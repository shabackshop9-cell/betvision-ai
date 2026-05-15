import React from "react";
import { Link, useLocation } from "wouter";
import { Activity, BarChart2, Hash, LayoutDashboard, Target } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/predictions", label: "Predictions", icon: Target },
    { href: "/bets", label: "Bet Tracker", icon: Hash },
    { href: "/analytics", label: "Analytics", icon: BarChart2 },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground dark selection:bg-primary/30">
      <aside className="w-64 border-r border-border bg-card flex flex-col hidden md:flex h-screen sticky top-0">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2 text-primary font-bold text-lg tracking-tight">
            <Activity className="h-5 w-5" />
            <span>BETVISION AI</span>
          </div>
        </div>
        <nav className="flex-1 py-6 px-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md transition-all text-sm font-medium",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border mt-auto">
          <div className="bg-accent rounded-lg p-4 flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs text-muted-foreground">
              <span>System Status</span>
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            </div>
            <div className="text-sm font-mono tracking-tight">
              LIVE DATA SYNC
            </div>
          </div>
        </div>
      </aside>
      
      <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden relative">
        <header className="h-16 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-30 flex items-center px-6 md:px-8">
          <div className="text-sm text-muted-foreground font-mono">
            {new Date().toUTCString()}
          </div>
        </header>
        <div className="p-6 md:p-8 flex-1 w-full max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
