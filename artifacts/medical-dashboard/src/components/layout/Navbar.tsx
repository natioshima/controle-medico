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

  const navLinks = user
    ? [
        { href: "/", label: "Calendário" },
        { href: "/daily", label: "Diário" },
        { href: "/summary", label: "Resumo" },
        ...(user.role === "admin"
          ? [{ href: "/admin", label: "Admin" }]
          : []),
      ]
    : [];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
      <div className="container mx-auto flex h-16 items-center px-4">
        <div className="mr-6 flex items-center">
          <span className="text-xl font-semibold tracking-tight text-primary">
            Agenda Médica
          </span>
        </div>

        {user && (
          <nav className="flex flex-1 items-center gap-4 text-sm font-medium overflow-x-auto">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "whitespace-nowrap transition-colors hover:text-primary",
                  location === href ? "text-primary" : "text-muted-foreground"
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
        )}

        {user && (
          <div className="ml-auto flex items-center space-x-3 pl-4">
            <span className="text-sm font-medium hidden sm:inline-block text-muted-foreground">
              {user.name}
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
