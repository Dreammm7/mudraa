import { ArrowUpRight, ArrowDownLeft, Clock, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface Transaction {
  id: string;
  type: "sent" | "received";
  amount: number;
  counterparty: string;
  note?: string;
  timestamp: Date;
  status?: string;
}

interface AuditLogProps {
  transactions: Transaction[];
  loading?: boolean;
}

const AuditLog = ({ transactions, loading }: AuditLogProps) => {
  const formatTime = (date: Date) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const txDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (txDate.getTime() === today.getTime()) {
      return `Today, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (txDate.getTime() === yesterday.getTime()) {
      return `Yesterday, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      }).format(date);
    }
  };

  if (loading) {
    return (
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 font-heading">
                <Shield className="w-5 h-5 text-primary" />
                Audit Log
              </CardTitle>
              <CardDescription>
                Transaction History
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
            <p className="text-muted-foreground">Loading transactions...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 font-heading">
              <Shield className="w-5 h-5 text-primary" />
              Audit Log
            </CardTitle>
            <CardDescription>
              Transaction History
            </CardDescription>
          </div>
          <Badge variant="secondary" className="font-mono text-xs">
            {transactions.length} records
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No transactions yet</p>
              <p className="text-sm text-muted-foreground/60">
                Your transfer history will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx, index) => (
                <div
                  key={tx.id}
                  className={`group p-4 rounded-xl border bg-card hover:bg-muted/50 transition-all duration-200 animate-slide-up ${tx.status === 'FAILED' ? 'opacity-60' : ''
                    }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${tx.type === "received"
                          ? "bg-success/10 text-success"
                          : "bg-destructive/10 text-destructive"
                        }`}>
                        {tx.type === "received" ? (
                          <ArrowDownLeft className="w-5 h-5" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">
                          {tx.type === "received" ? "From" : "To"}: @{tx.counterparty}
                        </p>
                        {tx.note && (
                          <p className="text-sm text-muted-foreground truncate">
                            {tx.note}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">
                            {formatTime(tx.timestamp)}
                          </span>
                          {tx.status && (
                            <Badge
                              variant={tx.status === 'SUCCESS' ? 'default' : 'destructive'}
                              className="text-xs"
                            >
                              {tx.status}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className={`font-semibold ${tx.type === "received" ? "text-success" : "text-destructive"
                        } ${tx.status === 'FAILED' ? 'opacity-60' : ''}`}>
                        {tx.type === "received" ? "+" : "-"}${tx.amount.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default AuditLog;
