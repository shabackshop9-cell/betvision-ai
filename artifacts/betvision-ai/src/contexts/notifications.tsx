import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";

export type NotificationType =
  | "ai_alert"
  | "vip_signal"
  | "match_start"
  | "streak_milestone"
  | "odds_movement"
  | "bet_settled"
  | "system";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  data?: Record<string, unknown>;
  urgent?: boolean;
}

interface NotificationContextValue {
  notifications: Notification[];
  unreadCount: number;
  soundEnabled: boolean;
  drawerOpen: boolean;
  setSoundEnabled: (v: boolean) => void;
  setDrawerOpen: (v: boolean) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  dismiss: (id: string) => void;
  clearAll: () => void;
  addNotification: (n: Omit<Notification, "id" | "timestamp" | "read">) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}

// Web Audio API sound generator - no files needed
function playSound(type: NotificationType, enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const gainNode = ctx.createGain();
    gainNode.connect(ctx.destination);
    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

    const freqMap: Record<NotificationType, number[]> = {
      ai_alert: [880, 1100],
      vip_signal: [660, 880, 1100],
      match_start: [440, 550],
      streak_milestone: [523, 659, 784, 1047],
      odds_movement: [330, 415],
      bet_settled: [523, 659],
      system: [440],
    };
    const freqs = freqMap[type] ?? [440];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.connect(gainNode);
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.15);
    });
    setTimeout(() => ctx.close(), 1000);
  } catch {
    // Audio not supported
  }
}

const NOTIFICATION_CONFIGS = {
  ai_alert: { icon: "🤖", color: "hsl(152,100%,50%)", label: "AI Alert" },
  vip_signal: { icon: "⭐", color: "hsl(43,96%,56%)", label: "VIP Signal" },
  match_start: { icon: "⚡", color: "hsl(199,89%,48%)", label: "Match Alert" },
  streak_milestone: { icon: "🔥", color: "hsl(24,95%,60%)", label: "Streak!" },
  odds_movement: { icon: "📈", color: "hsl(258,88%,66%)", label: "Odds Move" },
  bet_settled: { icon: "✅", color: "hsl(152,100%,50%)", label: "Bet Settled" },
  system: { icon: "💡", color: "hsl(215,20%,65%)", label: "System" },
};

export { NOTIFICATION_CONFIGS };

// Seed notifications shown on first load (realistic sportsbook events)
const SEED_NOTIFICATIONS: Omit<Notification, "id" | "timestamp" | "read">[] = [
  {
    type: "vip_signal",
    title: "VIP Signal: Bayern Munich",
    message: "High-value edge detected — Bayern Munich Win vs Borussia Dortmund. Edge: +8.3%. Confidence: 83%.",
    urgent: true,
    data: { predictionId: 1 },
  },
  {
    type: "ai_alert",
    title: "AI Alert: 83% Confidence",
    message: "New high-confidence prediction available for Bayern Munich vs Borussia Dortmund.",
    data: { predictionId: 1 },
  },
  {
    type: "streak_milestone",
    title: "🔥 Win Streak: 3 in a Row!",
    message: "You're on a 3-win streak! Your AI accuracy is running at 80%.",
    urgent: true,
  },
  {
    type: "odds_movement",
    title: "Odds Moved: Man City",
    message: "Manchester City Win odds shortened from 1.95 → 1.85 at Bet365. Possible sharp action.",
  },
  {
    type: "match_start",
    title: "Match Starting Soon",
    message: "Boston Celtics vs Miami Heat tips off in 45 minutes. Your prediction: Celtics Win.",
    data: { matchId: 3 },
  },
];

// Rotating live event pool for auto-generated notifications
const LIVE_EVENTS: Omit<Notification, "id" | "timestamp" | "read">[] = [
  {
    type: "odds_movement",
    title: "Sharp Money: Real Madrid",
    message: "Real Madrid odds drifting — 1.72 → 1.68 across 4 books in last 10 minutes.",
    urgent: false,
  },
  {
    type: "vip_signal",
    title: "VIP: Djokovic Value Edge",
    message: "AI detects +6.2% value on Djokovic Win vs Alcaraz. Best odds: 2.10 @ Pinnacle.",
    urgent: true,
  },
  {
    type: "ai_alert",
    title: "New Prediction: 78%",
    message: "AI generated a new signal for Manchester City vs Arsenal. Pick: Man City Win @ 1.85.",
  },
  {
    type: "match_start",
    title: "⚡ Match Goes Live",
    message: "Manchester City vs Arsenal is now LIVE. Current score: 0 — 0.",
    urgent: true,
  },
  {
    type: "odds_movement",
    title: "Line Movement Detected",
    message: "Knicks vs Bulls — NY Knicks line moved from -4.5 to -5.5. Sharp consensus forming.",
  },
  {
    type: "vip_signal",
    title: "VIP: NBA Value Bet",
    message: "Boston Celtics -7.5 showing +5.8% edge. Market hasn't adjusted yet — act fast.",
    urgent: true,
  },
  {
    type: "ai_alert",
    title: "AI Model Refreshed",
    message: "1.2M data points processed. 3 new high-confidence signals generated for tonight.",
  },
  {
    type: "bet_settled",
    title: "Bet Result: WON ✅",
    message: "Bayern Munich Win — CORRECT. Your prediction was right. Profit: +$155.00.",
    urgent: false,
  },
  {
    type: "streak_milestone",
    title: "🔥 Streak Extended: 4!",
    message: "4 consecutive wins! You're in the top 3% of analysts this week.",
    urgent: true,
  },
  {
    type: "odds_movement",
    title: "Steam Move Alert",
    message: "Heavy sharp action on Arsenal +1.5 — odds collapsed from 1.85 to 1.55 in 8 minutes.",
    urgent: true,
  },
];

let eventIdx = 0;

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try { return localStorage.getItem("bv_sound") !== "false"; } catch { return true; }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  function makeId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  const addNotification = useCallback((n: Omit<Notification, "id" | "timestamp" | "read">) => {
    const notif: Notification = { ...n, id: makeId(), timestamp: new Date(), read: false };
    setNotifications((prev) => [notif, ...prev].slice(0, 50));
    playSound(n.type, soundRef.current);

    const cfg = NOTIFICATION_CONFIGS[n.type];
    toast(n.title, {
      description: n.message,
      icon: cfg.icon,
      duration: n.urgent ? 6000 : 4000,
      style: {
        background: "hsl(222,40%,8%)",
        border: `1px solid ${cfg.color}33`,
        color: "hsl(210,40%,96%)",
        boxShadow: `0 8px 32px rgba(0,0,0,0.5), 0 0 20px ${cfg.color}18`,
      },
    });
  }, []);

  // Seed on mount
  useEffect(() => {
    const now = Date.now();
    const seeded: Notification[] = SEED_NOTIFICATIONS.map((n, i) => ({
      ...n,
      id: `seed-${i}`,
      timestamp: new Date(now - (SEED_NOTIFICATIONS.length - i) * 4 * 60 * 1000),
      read: false,
    }));
    setNotifications(seeded);
  }, []);

  // Auto-generate live events every 45 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const event = LIVE_EVENTS[eventIdx % LIVE_EVENTS.length];
      eventIdx++;
      addNotification(event);
    }, 45000);
    return () => clearInterval(interval);
  }, [addNotification]);

  useEffect(() => {
    try { localStorage.setItem("bv_sound", soundEnabled ? "true" : "false"); } catch {}
  }, [soundEnabled]);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const dismiss = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => setNotifications([]), []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications, unreadCount, soundEnabled, drawerOpen,
      setSoundEnabled, setDrawerOpen,
      markRead, markAllRead, dismiss, clearAll, addNotification,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}
