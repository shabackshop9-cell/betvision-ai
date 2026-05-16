import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, ChevronDown, ChevronUp } from "lucide-react";
import { useNotifications, NOTIFICATION_CONFIGS } from "@/contexts/notifications";
import { useLanguage } from "@/i18n";
import { formatDistanceToNow } from "date-fns";
import { fr as frLocale } from "date-fns/locale/fr";

export function FloatingActivity() {
  const { notifications } = useNotifications();
  const { tr, language } = useLanguage();
  const [expanded, setExpanded] = useState(false);

  const recent = notifications.slice(0, 5);

  return (
    <div className="fixed bottom-6 left-6 z-30 hidden md:block">
      <AnimatePresence mode="wait">
        {expanded ? (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: "spring", bounce: 0.2 }}
            className="rounded-2xl overflow-hidden w-72"
            style={{
              background: "rgba(7,9,18,0.95)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(24px)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(0,255,135,0.04)",
            }}
          >
            <div
              className="px-4 py-3 flex items-center justify-between"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary live-pulse" />
                <span className="text-xs font-bold tracking-wide text-foreground/80">{tr.activity.liveActivity}</span>
              </div>
              <button
                onClick={() => setExpanded(false)}
                className="h-6 w-6 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            <div className="p-3 space-y-2">
              <AnimatePresence mode="popLayout">
                {recent.map((n, i) => {
                  const cfg = NOTIFICATION_CONFIGS[n.type];
                  return (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      transition={{ delay: i * 0.04 }}
                      className="flex items-start gap-2.5 rounded-xl px-3 py-2"
                      style={{
                        background: n.read ? "rgba(255,255,255,0.02)" : `${cfg.color}08`,
                        border: `1px solid ${n.read ? "rgba(255,255,255,0.04)" : `${cfg.color}18`}`,
                      }}
                    >
                      <span className="text-sm shrink-0 mt-0.5">{cfg.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold leading-snug truncate">{n.title}</p>
                        <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                          {formatDistanceToNow(n.timestamp, {
                            addSuffix: true,
                            locale: language === "fr" ? frLocale : undefined,
                          })}
                        </p>
                      </div>
                      {!n.read && (
                        <div
                          className="h-1.5 w-1.5 rounded-full shrink-0 mt-1.5"
                          style={{ background: cfg.color, boxShadow: `0 0 4px ${cfg.color}` }}
                        />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {recent.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-3">{tr.activity.noActivity}</p>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="collapsed"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setExpanded(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-2xl"
            style={{
              background: "rgba(7,9,18,0.9)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(20px)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            }}
          >
            <Activity className="h-4 w-4 text-primary" />
            <span className="text-xs font-bold text-foreground/70">{tr.activity.live}</span>
            {recent.some((n) => !n.read) && (
              <div className="h-1.5 w-1.5 rounded-full bg-primary live-pulse" />
            )}
            <ChevronUp className="h-3 w-3 text-muted-foreground" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
