import { ReactNode } from "react";
import { Link } from "wouter";
import { CheckCircle2, ListTodo } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 glass-effect">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="font-display font-semibold text-lg tracking-tight">
              TaskFlow
            </span>
          </Link>

          <nav className="flex items-center gap-4">
            <Button variant="ghost" size="sm" className="hidden sm:flex items-center gap-2">
              <ListTodo className="w-4 h-4" />
              Board View
            </Button>
            <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center text-sm font-medium text-muted-foreground cursor-pointer hover:bg-muted transition-colors">
              U
            </div>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
