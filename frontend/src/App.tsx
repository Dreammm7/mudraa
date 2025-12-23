import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import { getUser } from "./lib/api";

const queryClient = new QueryClient();

/**
 * Full-page loader component with inline styles.
 * Renders even before CSS loads, preventing white screen flashes.
 */
const AppLoader = () => (
  <div style={{
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'hsl(210 20% 98%)',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  }}>
    <div style={{
      textAlign: 'center',
      animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: '3px solid hsl(210 40% 96%)',
        borderTop: '3px solid hsl(199 89% 48%)',
        borderRadius: '50%',
        margin: '0 auto 16px',
        animation: 'spin 1s linear infinite',
      }} />
      <p style={{
        fontSize: '14px',
        color: 'hsl(215 16% 47%)',
        margin: '0',
      }}>Loading...</p>
    </div>
    <style>{`
      @keyframes spin {
        to { transform: rotate(360deg); }
      }
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }
    `}</style>
  </div>
);

/**
 * App wrapper that initializes authentication state before rendering routes.
 * This ensures:
 * 1. Auth state is resolved from localStorage and API
 * 2. Routes can safely check isAuthenticated without race conditions
 * 3. A loader is shown during initialization
 * 4. Dashboard doesn't duplicate initialization logic
 */
const AppContent = () => {
  const [isInitializing, setIsInitializing] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Initialize auth state on app load
  // This resolves the user from localStorage + API before any routes render
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedUserId = localStorage.getItem('user_id');

        if (storedUserId) {
          setUserId(storedUserId);
          // Attempt to resolve user from API to ensure session is still valid
          try {
            const userData = await getUser(storedUserId);
            setUser(userData);
          } catch (error) {
            // User ID is stored but API returns error (invalid session)
            // Clear storage and let user login again
            console.warn('Stored user ID is invalid, clearing session');
            localStorage.removeItem('user_id');
            localStorage.removeItem('user_data');
            setUserId(null);
            setUser(null);
          }
        }
        // If no stored user ID, user is not authenticated (no error needed)
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Clear potentially corrupted auth data
        localStorage.removeItem('user_id');
        localStorage.removeItem('user_data');
      } finally {
        // CRITICAL: Always end initialization, even on error
        // This ensures routes can render (either Auth or Dashboard)
        setIsInitializing(false);
      }
    };

    initAuth();
  }, []);

  // While initializing, show loader (never show blank screen)
  if (isInitializing) {
    return <AppLoader />;
  }

  // After initialization, show routes based on resolved auth state
  // isAuthenticated is now a reliable flag (either we have a valid user or we don't)
  const isAuthenticated = !!user && !!userId;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />

        {/* /auth: only accessible when not authenticated */}
        <Route
          path="/auth"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Auth />
            )
          }
        />

        {/* /dashboard: only accessible when authenticated */}
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              // Pass user info to Dashboard to avoid re-fetching
              <Dashboard initialUser={user} />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

/**
 * Root App component with providers.
 * Wraps the actual app content to provide all necessary context.
 */
const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
