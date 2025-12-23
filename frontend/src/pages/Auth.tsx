import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Lock, User, Shield, Zap, BarChart3 } from "lucide-react";
import { register, login } from "@/lib/api";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [userIdentifier, setUserIdentifier] = useState(""); // Username or User ID for login
  const [displayName, setDisplayName] = useState(""); // Display name for registration
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let userData;

      if (isLogin) {
        // Login: use username or user_id
        if (!userIdentifier.trim()) {
          toast({
            title: "Missing information",
            description: "Please enter your username or User ID",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }

        userData = await login({ user_id: userIdentifier.trim() });
      } else {
        // Register: use display_name
        if (!displayName.trim()) {
          toast({
            title: "Missing information",
            description: "Please enter your display name",
            variant: "destructive",
          });
          setIsLoading(false);
          return;
        }

        console.log('Attempting registration with display_name:', displayName.trim());
        userData = await register({ display_name: displayName.trim() });
        console.log('Registration successful:', userData);

        toast({
          title: "Account created!",
          description: `Your username is @${userData.username}. Save it for future logins!`,
        });
      }

      // Store user data in localStorage
      localStorage.setItem('user_id', userData.user_id);
      localStorage.setItem('user_data', JSON.stringify(userData));

      toast({
        title: isLogin ? "Welcome back!" : "Account created!",
        description: "Redirecting to your dashboard...",
      });

      // Navigate to dashboard - will be handled by App.tsx routing
      navigate("/dashboard", { state: { user: userData } });
    } catch (error: any) {
      console.error('Auth error:', error);
      toast({
        title: isLogin ? "Login failed" : "Registration failed",
        description: error.message || "Please try again. Make sure the backend server is running.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: Shield, title: "Secure Transfers", description: "Bank-grade encryption for all transactions" },
    { icon: Zap, title: "Instant Processing", description: "Transfers complete in seconds" },
    { icon: BarChart3, title: "Audit Trail", description: "Immutable logs for every transaction" },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/20" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/30 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20">
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-2xl font-heading font-bold text-background">Mudra</span>
            </div>
            <h1 className="text-4xl xl:text-5xl font-heading font-bold text-background leading-tight mb-4">
              Peer-to-Peer
              <br />
              <span className="gradient-text">Fund Transfers</span>
              <br />
              Made Simple
            </h1>
            <p className="text-background/70 text-lg max-w-md">
              Send money securely with complete transparency. Every transaction logged immutably.
            </p>
          </div>

          <div className="space-y-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="flex items-start gap-4 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-10 h-10 rounded-lg bg-background/10 flex items-center justify-center shrink-0">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-background">{feature.title}</h3>
                  <p className="text-background/60 text-sm">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-background">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-heading font-bold">Mudra</span>
          </div>

          <Card className="border-0 shadow-xl">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="text-2xl font-heading">
                {isLogin ? "Welcome back" : "Create account"}
              </CardTitle>
              <CardDescription>
                {isLogin
                  ? "Enter your User ID or username to access your dashboard"
                  : "Get started with secure P2P transfers"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="displayName">Display Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="displayName"
                        type="text"
                        placeholder="John Doe"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="pl-10 h-12"
                        required={!isLogin}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      A unique username will be automatically generated for you
                    </p>
                  </div>
                )}

                {isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="userIdentifier">User ID or Username</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="userIdentifier"
                        type="text"
                        placeholder="User ID or @username"
                        value={userIdentifier}
                        onChange={(e) => setUserIdentifier(e.target.value)}
                        className="pl-10 h-12"
                        required
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      You can log in using your User ID or @username
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="gradient"
                  size="lg"
                  className="w-full"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="animate-pulse-soft">Processing...</span>
                  ) : (
                    <>
                      {isLogin ? "Sign In" : "Create Account"}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setUserIdentifier("");
                    setDisplayName("");
                  }}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {isLogin ? "Don't have an account? " : "Already have an account? "}
                  <span className="font-semibold text-primary">
                    {isLogin ? "Sign up" : "Sign in"}
                  </span>
                </button>
              </div>
            </CardContent>
          </Card>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
