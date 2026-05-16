import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Target,
  BookOpen,
  BarChart3,
  Zap,
  Menu,
  X,
  TrendingUp,
  Shield,
  Bell,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LiveTicker } from "./live-ticker";
import { NotificationDrawer } from "./notification-drawer";
import { FloatingActivity } from "./floating-activity";
import { AiAssistant } from "./ai-assistant";
import { UserMenu } from "./user-menu";
import { LanguageSwitcher } from "./language-switcher";
import { useNotifications } from "@/contexts/notifications";
import { useLanguage } from "@/i18n";

interface LayoutProps {
  children: React.ReactNode;
}

function NotificationBell() {
  const { unreadCount, setDrawerOpen, drawerOpen, notifications } = useNotifications();
  const hasUrgent = notifications.some((n) => n.urgent && !n.read);

  return (
    <button
      onClick={() => setDrawerOpen(!drawerOpen)}
      className="relative h-8 w-8 rounded-xl flex items-center justify-center transition-all duration-200"
      style={{
        background: drawerOpen
          ? "rgba(0,255,135,0.1)"
          : hasUrgent
          ? "rgba(255,60,60,0.08)"
          : "rgba(255,255,255,0.04)",
        border: drawerOpen
          ? "1px solid rgba(0,255,135,0.25)"
          : hasUrgent
          ? "1px solid rgba(255,60,60,0.2)"
          : "1px solid rgba(255,255,255,0.07)",
        boxShadow: drawerOpen ? "0 0 16px rgba(0,255,135,0.15)" : "none",
      }}
    >
      <Bell
        className="h-4 w-4"
        style={{ color: drawerOpen ? "hsl(152,100%,50%)" : hasUrgent ? "hsl(0,84%,60%)" : "hsl(215,20%,60%)" }}
      />
      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.div
            key="badge"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", bounce: 0.5 }}
            className="absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full flex items-center justify-center px-1"
            style={{
              background: hasUrgent ? "hsl(0,84%,55%)" : "hsl(152,100%,40%)",
              boxShadow: hasUrgent ? "0 0 8px rgba(255,60,60,0.6)" : "0 0 8px rgba(0,255,135,0.6)",
              fontSize: "9px",
              fontWeight: 800,
              color: "white",
              fontFamily: "monospace",
            }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </motion.div>
        )}
      </AnimatePresence>
      {hasUrgent && (
        <motion.div
          animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0, 0.4] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute inset-0 rounded-xl"
          style={{ border: "1px solid rgba(255,60,60,0.5)" }}
        />
      )}
    </button>
  );
}

function SidebarNav({ location, onClose }: { location: string; onClose?: () => void }) {
  const { tr } = useLanguage();
  const navItems = [
    { href: "/", label: tr.nav.dashboard, icon: LayoutDashboard, desc: tr.nav.dashboardDesc },
    { href: "/predictions", label: tr.nav.predictions, icon: Target, desc: tr.nav.predictionsDesc },
    { href: "/bets", label: tr.nav.betTracker, icon: BookOpen, desc: tr.nav.betTrackerDesc },
    { href: "/analytics", label: tr.nav.analytics, icon: BarChart3, desc: tr.nav.analyticsDesc },
    { href: "/settings", label: tr.nav.settings, icon: Settings, desc: tr.nav.settingsDesc },
  ];

  return (
    <nav className="flex-1 py-4 px-2 flex flex-col gap-0.5">
      {navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? location === "/"
            : location.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            className={cn(
              "group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative overflow-hidden",
              isActive
                ? "text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isActive && (
              <motion.div
                layoutId="activeNav"
                className="absolute inset-0 rounded-xl"
                style={{
                  background: "linear-gradient(135deg, rgba(0,255,135,0.18) 0%, rgba(0,255,135,0.06) 100%)",
                  boxShadow: "inset 0 0 0 1px rgba(0,255,135,0.2), 0 0 20px rgba(0,255,135,0.08)",
                }}
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            )}
            <div
              className={cn(
                "relative z-10 h-8 w-8 rounded-lg flex items-center justify-center transition-all duration-200 shrink-0",
                isActive
                  ? "bg-primary/20 text-primary"
                  : "bg-white/3 text-muted-foreground group-hover:bg-white/6 group-hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
            </div>
            <div className="relative z-10 min-w-0">
              <div
                className={cn(
                  "text-sm font-semibold leading-none mb-0.5",
                  isActive ? "text-primary" : "text-foreground/90"
                )}
              >
                {item.label}
              </div>
              <div className="text-[11px] text-muted-foreground/60 leading-none">{item.desc}</div>
            </div>
            {isActive && (
              <div className="relative z-10 ml-auto h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_6px_rgba(0,255,135,0.8)]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { tr, language } = useLanguage();

  const dateStr = new Date().toLocaleDateString(language === "fr" ? "fr-FR" : "en-GB", {
    weekday: "short", day: "numeric", month: "short",
  });

  return (
    <div className="flex min-h-screen bg-background text-foreground dark selection:bg-primary/30">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 flex-col h-screen sticky top-0 shrink-0"
        style={{ background: "hsl(222,47%,3%)", borderRight: "1px solid rgba(255,255,255,0.05)" }}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <Link href="/" className="flex items-center gap-2.5 group">
            <div
              className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105"
              style={{
                background: "linear-gradient(135deg, rgba(0,255,135,0.25) 0%, rgba(0,255,135,0.1) 100%)",
                boxShadow: "0 0 16px rgba(0,255,135,0.25), inset 0 0 0 1px rgba(0,255,135,0.3)",
              }}
            >
              <Zap className="h-4 w-4 text-primary" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-foreground leading-none">BETVISION</div>
              <div className="text-[10px] font-semibold tracking-[0.2em] text-primary leading-none mt-0.5">AI</div>
            </div>
          </Link>
        </div>

        <SidebarNav location={location} />

        {/* Bottom section */}
        <div className="p-3 space-y-2" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <div
            className="rounded-xl px-3 py-2.5"
            style={{
              background: "linear-gradient(135deg, rgba(245,193,64,0.08) 0%, rgba(245,193,64,0.03) 100%)",
              border: "1px solid rgba(245,193,64,0.15)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Shield className="h-3.5 w-3.5" style={{ color: "hsl(43,96%,56%)" }} />
              <span className="text-xs font-bold tracking-wide" style={{ color: "hsl(43,96%,56%)" }}>
                {tr.sidebar.vipAnalyst}
              </span>
            </div>
            <div className="text-[11px] text-muted-foreground/70 leading-snug">
              {tr.sidebar.fullMarketAccess}
            </div>
          </div>

          <div
            className="rounded-xl px-3 py-2 flex items-center justify-between"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
          >
            <div>
              <div className="text-[10px] text-muted-foreground/60 uppercase tracking-widest mb-0.5">
                {tr.sidebar.aiEngine}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary live-pulse inline-block" />
                <span className="text-xs font-semibold text-foreground/80">{tr.sidebar.live}</span>
              </div>
            </div>
            <TrendingUp className="h-4 w-4 text-primary/60" />
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", bounce: 0.1, duration: 0.4 }}
              className="fixed left-0 top-0 h-full w-72 z-50 flex flex-col md:hidden"
              style={{ background: "hsl(222,47%,3%)", borderRight: "1px solid rgba(255,255,255,0.07)" }}
            >
              <div className="h-16 flex items-center justify-between px-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <div className="flex items-center gap-2.5">
                  <div
                    className="h-8 w-8 rounded-lg flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg, rgba(0,255,135,0.25), rgba(0,255,135,0.1))", boxShadow: "0 0 16px rgba(0,255,135,0.25)" }}
                  >
                    <Zap className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-sm font-bold tracking-tight">BETVISION AI</span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <SidebarNav location={location} onClose={() => setMobileOpen(false)} />
              <div className="p-3" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                <LanguageSwitcher />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Header */}
        <header
          className="h-16 sticky top-0 z-30 flex items-center px-4 md:px-6 gap-4"
          style={{
            background: "rgba(7,9,14,0.85)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          <button
            className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 ml-auto">
            {/* Live data badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
              style={{ background: "rgba(0,255,135,0.06)", border: "1px solid rgba(0,255,135,0.15)" }}>
              <span className="h-1.5 w-1.5 rounded-full bg-primary live-pulse inline-block" />
              <span className="text-primary font-semibold tracking-wide">{tr.header.liveData}</span>
            </div>

            {/* Date */}
            <div className="text-xs text-muted-foreground font-mono hidden md:block">{dateStr}</div>

            {/* Language switcher */}
            <div className="hidden md:block">
              <LanguageSwitcher />
            </div>

            {/* Notification Bell */}
            <NotificationBell />

            {/* User menu */}
            <UserMenu />
          </div>
        </header>

        <LiveTicker />

        <div className="flex-1 p-4 md:p-6 lg:p-8 w-full max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      <NotificationDrawer />
      <FloatingActivity />
      <AiAssistant />
    </div>
  );
}
