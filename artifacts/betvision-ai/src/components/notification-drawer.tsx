import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, BellOff, CheckCheck, Trash2, Volume2, VolumeX } from "lucide-react";
import { useNotifications, NOTIFICATION_CONFIGS, type Notification } from "@/contexts/notifications";
import { useLanguage } from "@/i18n";
import { formatDistanceToNow } from "date-fns";
import { fr as frLocale } from "date-fns/locale/fr";

function NotificationItem({ n, onRead, onDismiss, language }: {
  n: Notification;
  onRead: (id: string) => void;
  onDismiss: (id: string) => void;
  language: string;
}) {
  const cfg = NOTIFICATION_CONFIGS[n.type];
  const timeAgo = formatDistanceToNow(n.timestamp, {
    addSuffix: true,
    locale: language === "fr" ? frLocale : undefined,
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.9 }}
      transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
      className="relative group cursor-pointer"
      onClick={() => onRead(n.id)}
    >
      <div
        className="rounded-2xl p-4 transition-all duration-200"
        style={{
          background: n.read ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.04)",
          border: n.read ? "1px solid rgba(255,255,255,0.05)" : `1px solid ${cfg.color}22`,
          boxShadow: n.read ? "none" : `0 0 20px ${cfg.color}10`,
        }}
      >
        {!n.read && (
          <div className="absolute top-3 right-3 h-2 w-2 rounded-full live-pulse"
            style={{ background: cfg.color, boxShadow: `0 0 6px ${cfg.color}` }} />
        )}
        {n.urgent && !n.read && (
          <div className="absolute top-0 left-0 right-0 h-px rounded-t-2xl"
            style={{ background: `linear-gradient(90deg, transparent, ${cfg.color}80, transparent)` }} />
        )}
        <div className="flex items-start gap-3 pr-4">
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 text-lg"
            style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}25` }}
          >
            {cfg.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[10px] font-bold tracking-widest uppercase" style={{ color: cfg.color }}>
                {cfg.label}
              </span>
              {n.urgent && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{ background: `${cfg.color}18`, color: cfg.color }}>
                  URGENT
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-foreground leading-snug">{n.title}</p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.message}</p>
            <p className="text-[10px] text-muted-foreground/50 mt-1.5">{timeAgo}</p>
          </div>
        </div>
        <button
          className="absolute top-2 right-2 h-6 w-6 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ background: "rgba(255,255,255,0.08)" }}
          onClick={(e) => { e.stopPropagation(); onDismiss(n.id); }}
        >
          <X className="h-3 w-3 text-muted-foreground" />
        </button>
      </div>
    </motion.div>
  );
}

export function NotificationDrawer() {
  const {
    notifications, unreadCount, soundEnabled, drawerOpen,
    setSoundEnabled, setDrawerOpen, markRead, markAllRead, dismiss, clearAll,
  } = useNotifications();
  const { tr, language } = useLanguage();

  const TYPE_LABELS: Record<string, string> = {
    all: tr.notifications.types.all,
    ai_alert: tr.notifications.types.ai,
    vip_signal: tr.notifications.types.vip,
    match_start: tr.notifications.types.matches,
    odds_movement: tr.notifications.types.odds,
    streak_milestone: tr.notifications.types.streaks,
  };

  const [filter, setFilter] = useState<string>("all");
  const filtered = filter === "all" ? notifications : notifications.filter((n) => n.type === filter);
  const urgentCount = notifications.filter((n) => n.urgent && !n.read).length;

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
            onClick={() => setDrawerOpen(false)}
          />

          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", bounce: 0.1, duration: 0.5 }}
            className="fixed right-0 top-0 h-full w-full sm:w-[400px] z-50 flex flex-col"
            style={{
              background: "hsl(222,47%,3%)",
              borderLeft: "1px solid rgba(255,255,255,0.07)",
              boxShadow: "-20px 0 60px rgba(0,0,0,0.6)",
            }}
          >
            {/* Header */}
            <div className="px-5 py-4 shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="h-8 w-8 rounded-xl flex items-center justify-center"
                    style={{ background: "rgba(0,255,135,0.1)", border: "1px solid rgba(0,255,135,0.2)" }}
                  >
                    <Bell className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-bold text-base leading-none">{tr.notifications.center}</h2>
                    {unreadCount > 0 && (
                      <p className="text-xs text-muted-foreground mt-0.5">{unreadCount} {tr.notifications.unread}</p>
                    )}
                  </div>
                  {urgentCount > 0 && (
                    <motion.span
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: "rgba(255,60,60,0.2)", color: "hsl(0,84%,60%)", border: "1px solid rgba(255,60,60,0.3)" }}
                    >
                      {urgentCount} {tr.notifications.urgent}
                    </motion.span>
                  )}
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="h-8 w-8 rounded-xl flex items-center justify-center transition-colors hover:bg-white/5"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{ background: "rgba(255,255,255,0.05)", color: "hsl(215,20%,55%)" }}
                >
                  <CheckCheck className="h-3 w-3" /> {tr.notifications.markAllRead}
                </button>
                <button
                  onClick={clearAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{ background: "rgba(255,255,255,0.05)", color: "hsl(215,20%,55%)" }}
                >
                  <Trash2 className="h-3 w-3" /> {tr.notifications.clearAll}
                </button>
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={{
                    background: soundEnabled ? "rgba(0,255,135,0.08)" : "rgba(255,255,255,0.05)",
                    color: soundEnabled ? "hsl(152,100%,50%)" : "hsl(215,20%,55%)",
                    border: soundEnabled ? "1px solid rgba(0,255,135,0.2)" : "1px solid transparent",
                  }}
                >
                  {soundEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                  {soundEnabled ? tr.notifications.soundOn : tr.notifications.soundOff}
                </button>
              </div>
            </div>

            {/* Type filter */}
            <div className="px-5 py-3 flex gap-1.5 overflow-x-auto shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
              {Object.entries(TYPE_LABELS).map(([key, label]) => {
                const count = key === "all" ? notifications.length : notifications.filter((n) => n.type === key).length;
                const isActive = filter === key;
                const cfg = key !== "all" ? NOTIFICATION_CONFIGS[key as keyof typeof NOTIFICATION_CONFIGS] : null;
                return (
                  <button
                    key={key}
                    onClick={() => setFilter(key)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0"
                    style={{
                      background: isActive ? (cfg ? `${cfg.color}15` : "rgba(255,255,255,0.1)") : "rgba(255,255,255,0.04)",
                      color: isActive ? (cfg?.color ?? "hsl(210,40%,96%)") : "hsl(215,20%,50%)",
                      border: isActive ? `1px solid ${cfg?.color ?? "rgba(255,255,255,0.2)"}33` : "1px solid transparent",
                    }}
                  >
                    {cfg?.icon && <span>{cfg.icon}</span>}
                    {label}
                    {count > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold"
                        style={{ background: isActive ? `${cfg?.color ?? "white"}22` : "rgba(255,255,255,0.06)" }}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Notifications list */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
              <AnimatePresence mode="popLayout">
                {filtered.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-16 text-center"
                  >
                    <BellOff className="h-10 w-10 text-muted-foreground/30 mb-3" />
                    <p className="text-sm text-muted-foreground">{tr.notifications.noNotifications}</p>
                  </motion.div>
                ) : (
                  filtered.map((n) => (
                    <NotificationItem key={n.id} n={n} onRead={markRead} onDismiss={dismiss} language={language} />
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 shrink-0 text-center"
              style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              <p className="text-[10px] text-muted-foreground/40">{tr.notifications.autoRefresh}</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
