import { useState, useEffect } from "react";
import {
  useListPredictions,
  getListPredictionsQueryKey,
  useGetValueBets,
  getGetValueBetsQueryKey,
} from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, AlertCircle, Zap, TrendingUp, Target } from "lucide-react";
import { useLanguage } from "@/i18n";

const SPORT_KEYS = ["All", "Football", "Basketball", "Tennis"] as const;
const SPORT_EMOJIS: Record<string, string> = { Football: "⚽", Basketball: "🏀", Tennis: "🎾", All: "🏟️" };

type ViewMode = "all" | "value";
type ValueRating = "all" | "strong" | "moderate" | "weak" | "negative";

function ConfidenceBar({ value, delay = 0 }: { value: number; delay?: number }) {
  const pct = Math.round(value * 100);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), delay + 100);
    return () => clearTimeout(t);
  }, [pct, delay]);
  const color = pct >= 75 ? "hsl(152,100%,50%)" : pct >= 60 ? "#F5C140" : "hsl(215,20%,55%)";
  const glow = pct >= 75 ? "0 0 8px rgba(0,255,135,0.6)" : pct >= 60 ? "0 0 8px rgba(245,193,64,0.5)" : "none";
  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
        <div className="h-full rounded-full"
          style={{ width: `${width}%`, background: color, boxShadow: glow, transition: "width 0.9s cubic-bezier(0.34,1.56,0.64,1)" }} />
      </div>
      <span className="font-mono text-xs tabular-nums w-8 text-right font-bold" style={{ color }}>{pct}%</span>
    </div>
  );
}

export default function Predictions() {
  const { tr } = useLanguage();
  const [sport, setSport] = useState("All");
  const [view, setView] = useState<ViewMode>("all");
  const [ratingFilter, setRatingFilter] = useState<ValueRating>("all");

  const VALUE_CONFIG = {
    strong: { label: tr.predictions.value.strong, color: "hsl(152,100%,50%)", bg: "rgba(0,255,135,0.08)", border: "rgba(0,255,135,0.25)" },
    moderate: { label: tr.predictions.value.moderate, color: "#F5C140", bg: "rgba(245,193,64,0.08)", border: "rgba(245,193,64,0.25)" },
    weak: { label: tr.predictions.value.weak, color: "hsl(215,20%,55%)", bg: "rgba(255,255,255,0.04)", border: "rgba(255,255,255,0.08)" },
    negative: { label: tr.predictions.value.negative, color: "hsl(0,84%,60%)", bg: "rgba(255,60,60,0.08)", border: "rgba(255,60,60,0.2)" },
  } as const;

  const SPORT_LABELS: Record<string, string> = {
    All: tr.predictions.sports.all,
    Football: tr.predictions.sports.football,
    Basketball: tr.predictions.sports.basketball,
    Tennis: tr.predictions.sports.tennis,
  };

  const allParams = sport !== "All" ? { sport } : undefined;
  const { data: predictions, isLoading: loadingAll } = useListPredictions(allParams, {
    query: { queryKey: getListPredictionsQueryKey(allParams), enabled: view === "all" },
  });

  const valueParams = {
    ...(sport !== "All" ? { sport } : {}),
    ...(ratingFilter !== "all" ? { rating: ratingFilter as "strong" | "moderate" | "weak" | "negative" } : {}),
  };
  const { data: valueBets, isLoading: loadingValue } = useGetValueBets(
    Object.keys(valueParams).length ? valueParams : undefined,
    { query: { queryKey: getGetValueBetsQueryKey(Object.keys(valueParams).length ? valueParams : undefined), enabled: view === "value" } }
  );

  const isLoading = view === "all" ? loadingAll : loadingValue;
  const data = view === "all" ? predictions : valueBets;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="h-1 w-5 rounded-full bg-primary" style={{ boxShadow: "0 0 8px rgba(0,255,135,0.8)" }} />
              <span className="text-xs font-semibold tracking-widest uppercase text-primary">{tr.predictions.label}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              {view === "value" ? tr.predictions.valueBets : tr.predictions.signalFeed}
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {view === "value" ? tr.predictions.rankedByEdge : tr.predictions.aiGeneratedPicks}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <button
              onClick={() => setView("all")}
              className="px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
              style={{
                background: view === "all" ? "rgba(255,255,255,0.07)" : "transparent",
                color: view === "all" ? "hsl(210,40%,96%)" : "hsl(215,20%,50%)",
              }}
            >
              {tr.predictions.allPicks}
            </button>
            <button
              onClick={() => setView("value")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
              style={{
                background: view === "value" ? "rgba(0,255,135,0.15)" : "transparent",
                color: view === "value" ? "hsl(152,100%,50%)" : "hsl(215,20%,50%)",
                boxShadow: view === "value" ? "0 0 20px rgba(0,255,135,0.15)" : "none",
              }}
            >
              <Zap className="h-3.5 w-3.5" />
              {tr.predictions.valueBets}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Sport filters */}
      <div className="flex gap-2 flex-wrap items-center">
        <div className="flex gap-2 flex-wrap">
          {SPORT_KEYS.map((s) => (
            <button
              key={s}
              onClick={() => setSport(s)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{
                background: sport === s ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.03)",
                border: sport === s ? "1px solid rgba(255,255,255,0.2)" : "1px solid rgba(255,255,255,0.06)",
                color: sport === s ? "hsl(210,40%,96%)" : "hsl(215,20%,50%)",
              }}
            >
              <span className="text-sm">{SPORT_EMOJIS[s]}</span>
              {SPORT_LABELS[s]}
            </button>
          ))}
        </div>

        {view === "value" && (
          <>
            <div className="h-5 w-px mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />
            {(["all", "strong", "moderate", "weak"] as const).map((r) => {
              const cfg = r === "all" ? null : VALUE_CONFIG[r];
              const isActive = ratingFilter === r;
              return (
                <button
                  key={r}
                  onClick={() => setRatingFilter(r)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200"
                  style={{
                    background: isActive ? (cfg?.bg ?? "rgba(255,255,255,0.08)") : "rgba(255,255,255,0.03)",
                    border: isActive ? `1px solid ${cfg?.border ?? "rgba(255,255,255,0.2)"}` : "1px solid rgba(255,255,255,0.06)",
                    color: isActive ? (cfg?.color ?? "hsl(210,40%,96%)") : "hsl(215,20%,50%)",
                  }}
                >
                  {r === "all" ? tr.predictions.allRatings : cfg!.label}
                </button>
              );
            })}
          </>
        )}
      </div>

      {/* Value summary tiles */}
      <AnimatePresence>
        {view === "value" && !isLoading && valueBets && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          >
            {(["strong", "moderate", "weak", "negative"] as const).map((rating) => {
              const count = valueBets.filter((v) => v.valueRating === rating).length;
              const cfg = VALUE_CONFIG[rating];
              const isActive = ratingFilter === rating;
              return (
                <motion.button
                  key={rating}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setRatingFilter(ratingFilter === rating ? "all" : rating)}
                  className="rounded-2xl p-4 text-left transition-all duration-200"
                  style={{
                    background: isActive ? cfg.bg : "rgba(255,255,255,0.025)",
                    border: `1px solid ${isActive ? cfg.border : "rgba(255,255,255,0.06)"}`,
                    boxShadow: isActive ? `0 0 20px ${cfg.bg}` : "none",
                  }}
                >
                  <div className="text-2xl font-mono font-bold mb-1" style={{ color: isActive ? cfg.color : "hsl(210,40%,90%)" }}>{count}</div>
                  <div className="text-xs font-medium" style={{ color: isActive ? cfg.color : "hsl(215,20%,50%)" }}>{cfg.label}</div>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cards */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-28 rounded-2xl skeleton-shimmer" />)}
        </div>
      ) : !data || data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-2xl text-center"
          style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.08)" }}>
          <AlertCircle className="h-10 w-10 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">{tr.predictions.noResults}</p>
        </div>
      ) : (
        <motion.div
          initial="hidden" animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
          className="space-y-3"
        >
          {data.map((pred, idx) => {
            const conf = Math.round(pred.confidence * 100);
            const isHigh = conf >= 75;
            const hasValue = "valueEdge" in pred;
            const valCfg = hasValue && "valueRating" in pred
              ? VALUE_CONFIG[pred.valueRating as keyof typeof VALUE_CONFIG]
              : null;
            return (
              <motion.div
                key={pred.id}
                variants={{ hidden: { opacity: 0, x: -16 }, show: { opacity: 1, x: 0 } }}
                transition={{ type: "spring", bounce: 0.2 }}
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
                        style={{ background: "linear-gradient(90deg, transparent, rgba(0,255,135,0.6), transparent)" }} />
                    )}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className="text-base">{SPORT_EMOJIS[pred.match.sport] ?? "🏟️"}</span>
                          <span className="text-[11px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-md"
                            style={{ background: "rgba(255,255,255,0.06)", color: "hsl(215,20%,65%)" }}>
                            {pred.match.sport}
                          </span>
                          <span className="text-xs text-muted-foreground/60 truncate">{pred.match.league}</span>
                          {pred.result && (
                            <span
                              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                              style={
                                pred.result === "correct"
                                  ? { background: "rgba(0,255,135,0.12)", color: "hsl(152,100%,50%)", border: "1px solid rgba(0,255,135,0.25)" }
                                  : { background: "rgba(255,60,60,0.12)", color: "hsl(0,84%,60%)", border: "1px solid rgba(255,60,60,0.25)" }
                              }
                            >
                              {pred.result === "correct" ? tr.predictions.correct : tr.predictions.wrong}
                            </span>
                          )}
                          {hasValue && "valueRating" in pred && "valueEdge" in pred && valCfg && (
                            <span
                              className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full"
                              style={{ background: valCfg.bg, color: valCfg.color, border: `1px solid ${valCfg.border}` }}
                            >
                              <Zap className="h-2.5 w-2.5" />
                              {(pred.valueEdge as number) >= 0 ? "+" : ""}{Math.round((pred.valueEdge as number) * 1000) / 10}%
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-sm leading-snug mb-2">
                          {pred.match.homeTeam} <span className="text-muted-foreground font-normal">{tr.common.vs}</span> {pred.match.awayTeam}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap mb-3">
                          <span className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            {tr.predictions.pick}: <span className="text-foreground font-semibold ml-1">{pred.outcome}</span>
                          </span>
                          <span className="text-white/10">·</span>
                          <span className="font-mono">{pred.odds}x</span>
                          {hasValue && "bestOdds" in pred && (
                            <>
                              <span className="text-white/10">·</span>
                              <span className="flex items-center gap-1">
                                <TrendingUp className="h-3 w-3 text-primary" />
                                <span className="font-mono font-bold" style={{ color: "hsl(152,100%,50%)" }}>
                                  {(pred as any).bestOdds}
                                </span>
                                <span className="text-muted-foreground/50">@ {(pred as any).bestBook}</span>
                              </span>
                            </>
                          )}
                        </div>
                        <ConfidenceBar value={pred.confidence} delay={idx * 60} />
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          <div
                            className="text-2xl font-mono font-bold"
                            style={{
                              color: isHigh ? "hsl(152,100%,50%)" : "hsl(210,40%,70%)",
                              textShadow: isHigh ? "0 0 16px rgba(0,255,135,0.5)" : "none",
                            }}
                          >
                            {conf}%
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
