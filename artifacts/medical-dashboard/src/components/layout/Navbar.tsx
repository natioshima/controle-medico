import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
      <div className="container mx-auto flex h-16 items-center px-4">
        <div className="mr-8 flex items-center">
          <span className="text-xl font-semibold tracking-tight text-primary">Agenda Médica</span>
        </div>
        <nav className="flex items-center gap-6 text-sm font-medium">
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
        </nav>
      </div>
    </header>
  );
}
