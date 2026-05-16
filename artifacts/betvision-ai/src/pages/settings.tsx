import { motion } from "framer-motion";
import { Bell, Volume2, Zap, Shield, RefreshCw, Trash2, ChevronRight, Moon } from "lucide-react";
import { useNotifications } from "@/contexts/notifications";
import { useFavorites } from "@/contexts/favorites";
import { useLanguage } from "@/i18n";
import { useState } from "react";

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="relative h-6 w-11 rounded-full transition-all duration-300 shrink-0"
      style={{
        background: value ? "hsl(152,100%,50%)" : "rgba(255,255,255,0.12)",
        boxShadow: value ? "0 0 12px rgba(0,255,135,0.4)" : "none",
      }}
    >
      <motion.div
        animate={{ x: value ? 20 : 2 }}
        transition={{ type: "spring", bounce: 0.3, duration: 0.3 }}
        className="absolute top-1 h-4 w-4 rounded-full bg-white shadow"
      />
    </button>
  );
}

function SettingsRow({
  icon: Icon, label, description, iconColor, children,
}: {
  icon: React.ElementType; label: string; description?: string; iconColor?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-4"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: `${iconColor ?? "rgba(255,255,255,0.08)"}20` }}>
          <Icon className="h-4 w-4" style={{ color: iconColor ?? "hsl(215,20%,60%)" }} />
        </div>
        <div>
          <p className="text-sm font-semibold">{label}</p>
          {description && <p className="text-xs text-muted-foreground/60 mt-0.5">{description}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 mb-1 mt-6 first:mt-0">
      <div className="h-px flex-1" style={{ background: "rgba(255,255,255,0.06)" }} />
      <span className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground/50">{title}</span>
      <div className="h-px flex-1" style={{ background: "rgba(255,255,255,0.06)" }} />
    </div>
  );
}

export default function Settings() {
  const { tr } = useLanguage();
  const { soundEnabled, setSoundEnabled, clearAll, notifications } = useNotifications();
  const { favorites } = useFavorites();

  const [notifAiAlert, setNotifAiAlert] = useState(true);
  const [notifVip, setNotifVip] = useState(true);
  const [notifMatch, setNotifMatch] = useState(true);
  const [notifOdds, setNotifOdds] = useState(true);
  const [notifStreak, setNotifStreak] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [compactMode, setCompactMode] = useState(false);
  const [showCleared, setShowCleared] = useState(false);

  const favCount = favorites.length;
  const favLabel = `${favCount} ${favCount !== 1 ? tr.settings.matchesSaved : tr.settings.matchSaved}`;

  return (
    <div className="max-w-2xl space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-1">
          <div className="h-1 w-5 rounded-full bg-primary" style={{ boxShadow: "0 0 8px rgba(0,255,135,0.8)" }} />
          <span className="text-xs font-semibold tracking-widest uppercase text-primary">{tr.settings.label}</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{tr.settings.preferences}</h1>
        <p className="text-muted-foreground mt-1 text-sm">{tr.settings.subtitle}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl px-5"
        style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <SectionHeader title={tr.settings.account} />
        <SettingsRow icon={Shield} label={tr.settings.vipPlan} description={tr.settings.vipDesc} iconColor="hsl(43,96%,56%)">
          <span className="text-xs font-bold px-2.5 py-1 rounded-xl"
            style={{ background: "rgba(245,193,64,0.12)", color: "hsl(43,96%,56%)", border: "1px solid rgba(245,193,64,0.25)" }}>
            {tr.settings.active}
          </span>
        </SettingsRow>
        <SettingsRow icon={Moon} label={tr.settings.darkMode} description={tr.settings.darkModeDesc} iconColor="hsl(258,88%,66%)">
          <span className="text-xs text-muted-foreground/50 font-medium">{tr.settings.alwaysDark}</span>
        </SettingsRow>
        <SettingsRow icon={RefreshCw} label={tr.settings.autoRefresh} description={tr.settings.autoRefreshDesc} iconColor="hsl(199,89%,48%)">
          <Toggle value={autoRefresh} onChange={setAutoRefresh} />
        </SettingsRow>

        <SectionHeader title={tr.settings.notifications} />
        <SettingsRow icon={Volume2} label={tr.settings.soundEffects} description={tr.settings.soundDesc} iconColor="hsl(152,100%,50%)">
          <Toggle value={soundEnabled} onChange={setSoundEnabled} />
        </SettingsRow>
        <SettingsRow icon={Zap} label={tr.settings.aiAlerts} description={tr.settings.aiAlertsDesc} iconColor="hsl(152,100%,50%)">
          <Toggle value={notifAiAlert} onChange={setNotifAiAlert} />
        </SettingsRow>
        <SettingsRow icon={Shield} label={tr.settings.vipSignals} description={tr.settings.vipSignalsDesc} iconColor="hsl(43,96%,56%)">
          <Toggle value={notifVip} onChange={setNotifVip} />
        </SettingsRow>
        <SettingsRow icon={Bell} label={tr.settings.matchAlerts} description={tr.settings.matchAlertsDesc} iconColor="hsl(199,89%,48%)">
          <Toggle value={notifMatch} onChange={setNotifMatch} />
        </SettingsRow>
        <SettingsRow icon={Bell} label={tr.settings.oddsMovement} description={tr.settings.oddsMovementDesc} iconColor="hsl(258,88%,66%)">
          <Toggle value={notifOdds} onChange={setNotifOdds} />
        </SettingsRow>
        <SettingsRow icon={Bell} label={tr.settings.streakMilestones} description={tr.settings.streakMilestonesDesc} iconColor="hsl(24,95%,60%)">
          <Toggle value={notifStreak} onChange={setNotifStreak} />
        </SettingsRow>

        <SectionHeader title={tr.settings.display} />
        <SettingsRow icon={Zap} label={tr.settings.compactMode} description={tr.settings.compactModeDesc} iconColor="hsl(215,20%,60%)">
          <Toggle value={compactMode} onChange={setCompactMode} />
        </SettingsRow>

        <SectionHeader title={tr.settings.data} />
        <SettingsRow
          icon={Bell}
          label={tr.settings.notificationHistory}
          description={`${notifications.length} ${tr.settings.notificationsStored}`}
          iconColor="hsl(215,20%,60%)"
        >
          <button
            onClick={() => { clearAll(); setShowCleared(true); setTimeout(() => setShowCleared(false), 2000); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
            style={{
              background: showCleared ? "rgba(0,255,135,0.1)" : "rgba(255,60,60,0.08)",
              color: showCleared ? "hsl(152,100%,50%)" : "hsl(0,84%,60%)",
              border: showCleared ? "1px solid rgba(0,255,135,0.2)" : "1px solid rgba(255,60,60,0.15)",
            }}
          >
            {showCleared ? tr.settings.cleared : <><Trash2 className="h-3 w-3" /> {tr.settings.clearAll}</>}
          </button>
        </SettingsRow>
        <SettingsRow icon={Shield} label={tr.settings.favoriteMatches} description={favLabel} iconColor="hsl(43,96%,56%)">
          <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
        </SettingsRow>

        <div className="py-6 text-center">
          <p className="text-[11px] text-muted-foreground/40">{tr.settings.version}</p>
        </div>
      </motion.div>
    </div>
  );
}
