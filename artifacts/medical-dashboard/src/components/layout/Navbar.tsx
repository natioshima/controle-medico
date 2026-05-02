import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const logout = useLogout();

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
        setLocation("/login");
      },
    });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
      <div className="container mx-auto flex h-16 items-center px-4">
        <div className="mr-8 flex items-center">
          <span className="text-xl font-semibold tracking-tight text-primary">Agenda Médica</span>
        </div>
        
        {user && (
          <nav className="flex flex-1 items-center gap-6 text-sm font-medium">
            <Link
              href="/"
              className={cn(
                "transition-colors hover:text-primary",
                location === "/" ? "text-primary" : "text-muted-foreground"
              )}
            >
              Calendário
            </Link>
            <Link
              href="/summary"
              className={cn(
                "transition-colors hover:text-primary",
                location === "/summary" ? "text-primary" : "text-muted-foreground"
              )}
            >
              Resumo Mensal
            </Link>
            {user.role === "admin" && (
              <Link
                href="/admin"
                className={cn(
                  "transition-colors hover:text-primary",
                  location === "/admin" ? "text-primary" : "text-muted-foreground"
                )}
              >
                Painel Administrativo
              </Link>
            )}
          </nav>
        )}

        {user && (
          <div className="ml-auto flex items-center space-x-4">
            <span className="text-sm font-medium hidden sm:inline-block">
              Olá, {user.name}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={logout.isPending}
            >
              Sair
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
