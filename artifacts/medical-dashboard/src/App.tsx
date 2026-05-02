import { Navbar } from "@/components/layout/Navbar";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { useAuth } from "@/contexts/AuthContext";
import { AdminRoute } from "@/components/layout/ProtectedRoute";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import CalendarPage from "@/pages/calendar";
import DailyPage from "@/pages/daily";
import SummaryPage from "@/pages/summary";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import AdminPage from "@/pages/admin";

const queryClient = new QueryClient();

function AppShell() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f8fafc",
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            border: "3px solid #e2e8f0",
            borderTopColor: "#0d9488",
            animation: "spin 0.7s linear infinite",
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <Switch>
      {/* Public routes — no app navbar */}
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />

      {/* Root: landing for guests, calendar for logged-in users */}
      <Route path="/">
        {user ? (
          <div className="flex min-h-screen flex-col bg-background">
            <Navbar />
            <main className="flex-1">
              <CalendarPage />
            </main>
          </div>
        ) : (
          <LandingPage />
        )}
      </Route>

      {/* Protected app routes */}
      <Route path="/daily">
        {user ? (
          <div className="flex min-h-screen flex-col bg-background">
            <Navbar />
            <main className="flex-1">
              <DailyPage />
            </main>
          </div>
        ) : (
          <Redirect to="/" />
        )}
      </Route>

      <Route path="/summary">
        {user ? (
          <div className="flex min-h-screen flex-col bg-background">
            <Navbar />
            <main className="flex-1">
              <SummaryPage />
            </main>
          </div>
        ) : (
          <Redirect to="/" />
        )}
      </Route>

      <Route path="/admin">
        {user ? (
          <div className="flex min-h-screen flex-col bg-background">
            <Navbar />
            <main className="flex-1">
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            </main>
          </div>
        ) : (
          <Redirect to="/" />
        )}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppShell />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
