import { Navbar } from "@/components/layout/Navbar";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute, AdminRoute } from "@/components/layout/ProtectedRoute";
import NotFound from "@/pages/not-found";
import CalendarPage from "@/pages/calendar";
import DailyPage from "@/pages/daily";
import SummaryPage from "@/pages/summary";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import AdminPage from "@/pages/admin";

const queryClient = new QueryClient();

function Router() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/login" component={LoginPage} />
          <Route path="/register" component={RegisterPage} />

          <Route path="/">
            <ProtectedRoute>
              <CalendarPage />
            </ProtectedRoute>
          </Route>

          <Route path="/daily">
            <ProtectedRoute>
              <DailyPage />
            </ProtectedRoute>
          </Route>

          <Route path="/summary">
            <ProtectedRoute>
              <SummaryPage />
            </ProtectedRoute>
          </Route>

          <Route path="/admin">
            <AdminRoute>
              <AdminPage />
            </AdminRoute>
          </Route>

          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
