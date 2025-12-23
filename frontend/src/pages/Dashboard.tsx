import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { LogOut, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import BalanceCard from "@/components/dashboard/BalanceCard";
import TransferForm from "@/components/dashboard/TransferForm";
import AuditLog, { Transaction } from "@/components/dashboard/AuditLog";
import { getUser, getTransactions, transfer, User } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface DashboardProps {
  initialUser?: User;
}

const Dashboard = ({ initialUser }: DashboardProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const [user, setUser] = useState<User | null>(initialUser || null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(!initialUser);
  const [transactionsLoading, setTransactionsLoading] = useState(true);

  // Memoize user ID to avoid unnecessary re-fetches
  const userId = useMemo(() => {
    const stateUser = location.state?.user;
    return initialUser?.user_id || stateUser?.user_id || localStorage.getItem('user_id');
  }, [location.state, initialUser]);

  // Initialize user - optimized to use initial user immediately and fetch in parallel
  useEffect(() => {
    const initializeUser = async () => {
      // Check if user data was passed from Auth page or App.tsx
      const stateUser = location.state?.user;
      const storedUserId = localStorage.getItem('user_id');
      const storedUserData = localStorage.getItem('user_data');

      // If initialUser was passed from App.tsx, we already have a valid user
      if (initialUser) {
        setUser(initialUser);
        localStorage.setItem('user_id', initialUser.user_id);
        localStorage.setItem('user_data', JSON.stringify(initialUser));
        setLoading(false);

        // Fetch fresh transactions in parallel
        getTransactions(initialUser.user_id)
          .then((txData) => {
            transformAndSetTransactions(txData, initialUser.username);
          })
          .catch((error) => {
            console.error('Failed to fetch transactions:', error);
            setTransactionsLoading(false);
          });
        return;
      }

      if (!storedUserId && !stateUser) {
        // No user found, redirect to auth
        navigate("/auth");
        return;
      }

      // If we have state user, use it immediately (no loading delay)
      if (stateUser) {
        setUser(stateUser);
        localStorage.setItem('user_id', stateUser.user_id);
        localStorage.setItem('user_data', JSON.stringify(stateUser));
        setLoading(false);

        // Fetch fresh data and transactions in parallel
        Promise.all([
          getUser(stateUser.user_id).catch(() => stateUser), // Fallback to state user if fetch fails
          getTransactions(stateUser.user_id).catch(() => [])
        ]).then(([userData, txData]) => {
          setUser(userData);
          localStorage.setItem('user_data', JSON.stringify(userData));
          transformAndSetTransactions(txData, userData.username);
        });
        return;
      }

      // If we have stored user data, use it immediately
      if (storedUserData) {
        try {
          const parsedUser = JSON.parse(storedUserData);
          setUser(parsedUser);
          setLoading(false);
        } catch {
          // If parsing fails, continue to fetch
        }
      }

      // Fetch user data and transactions in parallel (performance optimization)
      if (storedUserId) {
        Promise.all([
          getUser(storedUserId),
          getTransactions(storedUserId)
        ]).then(([userData, txData]) => {
          setUser(userData);
          localStorage.setItem('user_data', JSON.stringify(userData));
          transformAndSetTransactions(txData, userData.username);
        }).catch((error: any) => {
          toast({
            title: "Error",
            description: error.message || "Failed to load data",
            variant: "destructive",
          });
          // Clear invalid data and redirect to auth
          localStorage.removeItem('user_id');
          localStorage.removeItem('user_data');
          navigate("/auth");
        }).finally(() => {
          setLoading(false);
          setTransactionsLoading(false);
        });
      }
    };

    initializeUser();
  }, [navigate, location.state, toast]);

  // Transform transactions - memoized to avoid recalculation
  const transformAndSetTransactions = useCallback((txData: any[], currentUsername: string) => {
    const transformedTransactions: Transaction[] = txData.map((tx) => {
      const isSent = tx.sender_username === currentUsername;
      return {
        id: tx.id,
        type: isSent ? "sent" : "received",
        amount: tx.amount,
        counterparty: isSent ? tx.receiver_username : tx.sender_username,
        timestamp: new Date(tx.timestamp),
        status: tx.status,
      };
    });
    setTransactions(transformedTransactions);
    setTransactionsLoading(false);
  }, []);

  // Optimized transfer handler - only reloads what's necessary
  const handleTransfer = useCallback(async (recipient: string, amount: number, note: string) => {
    if (!user) return;

    try {
      const receiverUsername = recipient.trim().replace('@', '');

      await transfer({
        sender_id: user.user_id,
        receiver_username: receiverUsername,
        amount: amount,
      });

      toast({
        title: "Transfer successful!",
        description: `$${amount.toFixed(2)} sent to @${receiverUsername}`,
      });

      // Reload user data and transactions in parallel (performance optimization)
      Promise.all([
        getUser(user.user_id),
        getTransactions(user.user_id)
      ]).then(([userData, txData]) => {
        setUser(userData);
        localStorage.setItem('user_data', JSON.stringify(userData));
        transformAndSetTransactions(txData, userData.username);
      });
    } catch (error: any) {
      toast({
        title: "Transfer failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
      throw error;
    }
  }, [user, toast, transformAndSetTransactions]);

  const handleLogout = () => {
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_data');
    navigate("/auth");
  };

  // Memoize totals calculation to avoid recalculation on every render
  const { incoming, outgoing } = useMemo(() => {
    const incoming = transactions
      .filter(t => t.type === "received" && t.status === "SUCCESS")
      .reduce((sum, t) => sum + t.amount, 0);

    const outgoing = transactions
      .filter(t => t.type === "sent" && t.status === "SUCCESS")
      .reduce((sum, t) => sum + t.amount, 0);

    return { incoming, outgoing };
  }, [transactions]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-heading font-bold">Mudra</span>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-heading font-bold mb-2">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {user.display_name}!
          </h1>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-muted-foreground">
              Here's your account overview
            </p>
            {user.username && (
              <>
                <span className="text-muted-foreground">•</span>
                <p className="text-muted-foreground font-medium">
                  @{user.username}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="animate-slide-up">
              <BalanceCard
                balance={user.balance}
                incoming={incoming}
                outgoing={outgoing}
              />
            </div>

            <div className="animate-slide-up" style={{ animationDelay: "100ms" }}>
              <AuditLog transactions={transactions} loading={transactionsLoading} />
            </div>
          </div>

          {/* Right Column */}
          <div className="animate-slide-up" style={{ animationDelay: "200ms" }}>
            <TransferForm onTransfer={handleTransfer} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
