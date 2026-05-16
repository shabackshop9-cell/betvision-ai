import { useGetDashboardSummary, getGetDashboardSummaryQueryKey, useGetTrendingPredictions, getGetTrendingPredictionsQueryKey } from "@workspace/api-client-react";
import { ArrowUpRight, TrendingUp, Target, Flame, Hash, Brain, ChevronRight, Cpu, Activity } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/i18n";

import type { Variants } from "framer-motion";

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, bounce: 0.3 } },
};

function AnimatedNumber({ value, prefix = "", suffix = "", decimals = 1 }: { value: number; prefix?: string; suffix?: string; decimals?: number }) {
  const [displayed, setDisplayed] = useState(0);
  const ref = useRef(false);
  useEffect(() => {
    if (ref.current) return;
    ref.current = true;
    const start = Date.now();
    const duration = 1200;
    const raf = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(eased * value);
      if (progress < 1) requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }, [value]);
  return <>{prefix}{displayed.toFixed(decimals)}{suffix}</>;
}

function ConfidenceBar({ value, delay = 0 }: { value: number; delay?: number }) {
  const pct = Math.round(value * 100);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), delay);
    return () => clearTimeout(t);
  }, [pct, delay]);
  const color = pct >= 75 ? "rgba(0,255,135,1)" : pct >= 60 ? "#F5C140" : "rgba(120,120,140,1)";
  const glow = pct >= 75 ? "0 0 12px rgba(0,255,135,0.5)" : pct >= 60 ? "0 0 12px rgba(245,193,64,0.4)" : "none";
  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
        <div className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${width}%`, background: color, boxShadow: glow }} />
      </div>
      <span className="font-mono text-xs tabular-nums w-8 text-right font-semibold" style={{ color }}>{pct}%</span>
    </div>
  );
}

const SPORT_EMOJIS: Record<string, string> = { Football: "⚽", Basketball: "🏀", Tennis: "🎾" };

function StatCard({
  label, value, sub, subColor, icon: Icon, accent, delay = 0,
}: {
  label: string; value: React.ReactNode; sub?: string; subColor?: string;
  icon: React.ElementType; accent: "neon" | "gold" | "purple" | "default"; delay?: number;
}) {
  const accentStyles = {
    neon: { border: "rgba(0,255,135,0.2)", glow: "rgba(0,255,135,0.12)", iconBg: "rgba(0,255,135,0.12)", iconColor: "hsl(152,100%,50%)" },
    gold: { border: "rgba(245,193,64,0.25)", glow: "rgba(245,193,64,0.1)", iconBg: "rgba(245,193,64,0.12)", iconColor: "hsl(43,96%,56%)" },
    purple: { border: "rgba(124,58,237,0.25)", glow: "rgba(124,58,237,0.1)", iconBg: "rgba(124,58,237,0.12)", iconColor: "hsl(258,88%,66%)" },
    default: { border: "rgba(255,255,255,0.08)", glow: "transparent", iconBg: "rgba(255,255,255,0.05)", iconColor: "hsl(215,20%,50%)" },
  };
  const s = accentStyles[accent];
  return (
    <motion.div
      variants={item}
      className="relative rounded-2xl p-5 overflow-hidden group cursor-default"
      style={{
        background: "rgba(255,255,255,0.025)", border: `1px solid ${s.border}`,
        backdropFilter: "blur(20px)", boxShadow: `0 8px 32px rgba(0,0,0,0.3), 0 0 40px ${s.glow}`,
        transition: "all 0.3s ease",
      }}
      whileHover={{ y: -3, boxShadow: `0 16px 48px rgba(0,0,0,0.4), 0 0 60px ${s.glow}` }}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">{label}</p>
        <div className="h-8 w-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: s.iconBg }}>
          <Icon className="h-4 w-4" style={{ color: s.iconColor }} />
        </div>
      </div>
      <div className="text-2xl font-bold font-mono" style={{ color: s.iconColor !== "hsl(215,20%,50%)" ? s.iconColor : undefined }}>
        {value}
      </div>
      {sub && <p className="text-xs mt-1.5" style={{ color: subColor ?? "hsl(215,20%,50%)" }}>{sub}</p>}
    </motion.div>
  );
}

export default function Dashboard() {
  const { tr } = useLanguage();

  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() },
  });
  const { data: trending, isLoading: loadingTrending } = useGetTrendingPredictions({
    query: { queryKey: getGetTrendingPredictionsQueryKey() },
  });

  const hour = new Date().getHours();
  const greetingKey = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const greeting = tr.greeting[greetingKey];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="flex items-center gap-2 mb-1">
          <div className="h-1 w-6 rounded-full bg-primary" style={{ boxShadow: "0 0 8px rgba(0,255,135,0.8)" }} />
          <span className="text-xs font-semibold tracking-widest uppercase text-primary">{tr.dashboard.commandCenter}</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          {greeting}, <span className="gradient-text-neon">{tr.userMenu.analyst}</span>
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm">{tr.dashboard.subtitle}</p>
      </motion.div>

      {/* Stats Grid */}
      {loadingSummary ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 rounded-2xl skeleton-shimmer" />)}
        </div>
      ) : summary ? (
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label={tr.dashboard.totalProfit}
            value={<AnimatedNumber value={summary.totalProfit} prefix="$" decimals={2} />}
            sub={`${tr.dashboard.performance.roi}: ${summary.roi.toFixed(1)}%`}
            subColor={summary.roi >= 0 ? "hsl(152,100%,50%)" : "hsl(0,84%,60%)"}
            icon={TrendingUp} accent="neon"
          />
          <StatCard
            label={tr.dashboard.winRate}
            value={<AnimatedNumber value={summary.winRate} suffix="%" />}
            sub={`${tr.dashboard.aiAccuracy}: ${summary.aiAccuracy.toFixed(1)}%`}
            subColor="hsl(258,88%,66%)"
            icon={Target} accent="gold"
          />
          <StatCard
            label={tr.dashboard.hotStreak}
            value={`${summary.currentStreak > 0 ? "🔥 " : ""}${summary.currentStreak}W`}
            sub={`${tr.dashboard.bestWins}: ${summary.bestStreak} ${tr.dashboard.wins}`}
            icon={Flame} accent="purple"
          />
          <StatCard
            label={tr.dashboard.trackedBets}
            value={summary.totalBets}
            sub={`${summary.wonBets}W · ${summary.lostBets}L · ${summary.pendingBets} ${tr.dashboard.pending}`}
            icon={Hash} accent="default"
          />
        </motion.div>
      ) : null}

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Trending Signals */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <h2 className="font-bold text-base">{tr.dashboard.trendingSignals}</h2>
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                style={{ background: "rgba(0,255,135,0.1)", color: "hsl(152,100%,50%)", border: "1px solid rgba(0,255,135,0.2)" }}>
                {tr.dashboard.live}
              </span>
            </div>
            <Link href="/predictions" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors font-medium">
              {tr.dashboard.viewAll} <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {loadingTrending
              ? [...Array(4)].map((_, i) => <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />)
              : trending?.slice(0, 4).map((pred, idx) => {
                  const conf = Math.round(pred.confidence * 100);
                  const isHigh = conf >= 75;
                  return (
                    <motion.div
                      key={pred.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.08, type: "spring", bounce: 0.3 }}
                    >
                      <Link href={`/predictions/${pred.id}`}>
                        <div
                          className="rounded-2xl p-4 cursor-pointer group relative overflow-hidden bet-card-hover"
                          style={{
                            background: "rgba(255,255,255,0.025)",
                            border: isHigh ? "1px solid rgba(0,255,135,0.15)" : "1px solid rgba(255,255,255,0.06)",
                          }}
                        >
                          {isHigh && (
                            <div className="absolute top-0 left-0 right-0 h-px"
                              style={{ background: "linear-gradient(90deg, transparent, rgba(0,255,135,0.5), transparent)" }} />
                          )}
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                <span className="text-base">{SPORT_EMOJIS[pred.match.sport] ?? "🏟️"}</span>
                                <span className="text-xs font-bold tracking-wide uppercase px-2 py-0.5 rounded-md"
                                  style={{ background: "rgba(255,255,255,0.06)", color: "hsl(215,20%,65%)" }}>
                                  {pred.match.sport}
                                </span>
                                <span className="text-xs text-muted-foreground/60 truncate">{pred.match.league}</span>
                              </div>
                              <p className="font-semibold text-sm leading-snug mb-2">
                                {pred.match.homeTeam} <span className="text-muted-foreground font-normal">{tr.common.vs}</span> {pred.match.awayTeam}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {tr.dashboard.pick}: <span className="text-foreground font-semibold">{pred.outcome}</span>
                                <span className="mx-2 text-white/10">·</span>
                                <span className="font-mono">{pred.odds}x</span>
                              </p>
                            </div>
                            <div className="flex flex-col items-end shrink-0 gap-1">
                              <div
                                className="text-2xl font-mono font-bold"
                                style={{ color: isHigh ? "hsl(152,100%,50%)" : "hsl(215,20%,70%)", textShadow: isHigh ? "0 0 16px rgba(0,255,135,0.4)" : "none" }}
                              >
                                {conf}%
                              </div>
                              <div className="text-[10px] tracking-widest text-muted-foreground/60 uppercase">{tr.dashboard.conf}</div>
                              <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary transition-colors mt-1" />
                            </div>
                          </div>
                          <div className="mt-3">
                            <ConfidenceBar value={pred.confidence} delay={idx * 100 + 300} />
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
          </div>
        </div>

        {/* Right panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* AI Engine */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, type: "spring", bounce: 0.2 }}
            className="rounded-2xl overflow-hidden"
            style={{
              background: "linear-gradient(135deg, rgba(245,193,64,0.07) 0%, rgba(245,193,64,0.02) 100%)",
              border: "1px solid rgba(245,193,64,0.2)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3), 0 0 40px rgba(245,193,64,0.06)",
            }}
          >
            <div className="px-5 py-4" style={{ borderBottom: "1px solid rgba(245,193,64,0.1)" }}>
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4" style={{ color: "hsl(43,96%,56%)" }} />
                <span className="text-sm font-bold tracking-wide gradient-text-gold">{tr.dashboard.aiEngine.title}</span>
              </div>
            </div>
            <div className="px-5 py-4 space-y-3">
              {[
                { label: tr.dashboard.aiEngine.modelVersion, value: "v4.2.1-beta" },
                { label: tr.dashboard.aiEngine.confidenceThreshold, value: "≥ 70%" },
                { label: tr.dashboard.aiEngine.dataPoints, value: "1.2M+" },
                { label: tr.dashboard.aiEngine.predictionAccuracy, value: summary ? `${summary.aiAccuracy.toFixed(1)}%` : "—" },
                { label: tr.dashboard.aiEngine.status, value: tr.dashboard.aiEngine.optimal },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{row.label}</span>
                  <span className="text-xs font-mono font-semibold text-foreground/90">{row.value}</span>
                </div>
              ))}
              <div className="pt-3" style={{ borderTop: "1px solid rgba(245,193,64,0.1)" }}>
                <p className="text-xs text-muted-foreground/70 leading-relaxed">{tr.dashboard.aiEngine.description}</p>
              </div>
            </div>
          </motion.div>

          {/* Quick Stats */}
          {summary && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
              className="rounded-2xl p-5 space-y-4"
              style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-bold">{tr.dashboard.performance.title}</span>
              </div>
              {[
                { label: tr.dashboard.performance.totalWagered, value: `$${summary.totalWagered.toFixed(0)}`, color: undefined },
                { label: tr.dashboard.performance.avgBetSize, value: `$${summary.totalBets > 0 ? (summary.totalWagered / summary.totalBets).toFixed(2) : "0"}`, color: undefined },
                { label: tr.dashboard.performance.roi, value: `${summary.roi >= 0 ? "+" : ""}${summary.roi.toFixed(1)}%`, color: summary.roi >= 0 ? "hsl(152,100%,50%)" : "hsl(0,84%,60%)" },
                { label: tr.dashboard.performance.winLossRecord, value: `${summary.wonBets}W — ${summary.lostBets}L`, color: undefined },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-1.5"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  <span className="text-xs text-muted-foreground">{row.label}</span>
                  <span className="text-xs font-mono font-bold" style={{ color: row.color ?? "hsl(210,40%,90%)" }}>{row.value}</span>
                </div>
              ))}
              <Link href="/analytics"
                className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl text-xs font-semibold transition-all duration-200"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "hsl(215,20%,65%)" }}>
                {tr.dashboard.performance.fullAnalytics} <ArrowUpRight className="h-3 w-3" />
              </Link>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
