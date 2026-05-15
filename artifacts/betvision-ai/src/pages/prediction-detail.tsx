import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import {
  useGetPrediction,
  getGetPredictionQueryKey,
  useCreateBet,
  getListBetsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, Target, AlertCircle, CheckCircle2, Clock, Zap } from "lucide-react";
import { MarketOddsPanel } from "@/components/market-odds-panel";

const SPORT_EMOJIS: Record<string, string> = { Football: "⚽", Basketball: "🏀", Tennis: "🎾" };

function ConfidenceRing({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const [animated, setAnimated] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setAnimated(pct), 200);
    return () => clearTimeout(t);
  }, [pct]);

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dash = (animated / 100) * circumference;
  const color = pct >= 75 ? "#00FF87" : pct >= 60 ? "#F5C140" : "#6B7280";
  const glow = pct >= 75 ? "drop-shadow(0 0 8px rgba(0,255,135,0.7))" : pct >= 60 ? "drop-shadow(0 0 8px rgba(245,193,64,0.6))" : "none";

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width="100" height="100" className="rotate-[-90deg]">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
          <circle
            cx="50" cy="50" r={radius} fill="none"
            stroke={color} strokeWidth="6"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={circumference - dash}
            strokeLinecap="round"
            style={{
              filter: glow,
              transition: "stroke-dashoffset 1.2s cubic-bezier(0.34,1.56,0.64,1)",
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-mono font-bold" style={{ color }}>{pct}%</span>
          <span className="text-[9px] text-muted-foreground uppercase tracking-widest">Conf.</span>
        </div>
      </div>
    </div>
  );
}

function GlassCard({ children, className = "", style = {} }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`rounded-2xl overflow-hidden ${className}`}
      style={{
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(20px)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export default function PredictionDetail() {
  const { id } = useParams<{ id: string }>();
  const numId = parseInt(id ?? "0", 10);
  const queryClient = useQueryClient();
  const createBet = useCreateBet();

  const { data: prediction, isLoading } = useGetPrediction(numId, {
    query: { enabled: !!numId, queryKey: getGetPredictionQueryKey(numId) },
  });

  const [amount, setAmount] = useState("");
  const [betSubmitted, setBetSubmitted] = useState(false);
  const [betError, setBetError] = useState("");

  function handleTrackBet(e: React.FormEvent) {
    e.preventDefault();
    if (!prediction || !amount || parseFloat(amount) <= 0) {
      setBetError("Enter a valid stake amount.");
      return;
    }
    setBetError("");
    createBet.mutate(
      {
        data: {
          matchId: prediction.matchId,
          predictionId: prediction.id,
          amount: parseFloat(amount),
          odds: prediction.odds,
          outcome: prediction.outcome,
        },
      },
      {
        onSuccess: () => {
          setBetSubmitted(true);
          queryClient.invalidateQueries({ queryKey: getListBetsQueryKey() });
        },
        onError: () => setBetError("Failed to track bet. Try again."),
      }
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4 max-w-3xl">
        <div className="h-8 w-40 rounded-xl skeleton-shimmer" />
        <div className="h-48 rounded-2xl skeleton-shimmer" />
        <div className="h-32 rounded-2xl skeleton-shimmer" />
        <div className="h-64 rounded-2xl skeleton-shimmer" />
      </div>
    );
  }

  if (!prediction) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Prediction Not Found</h2>
        <Link href="/predictions" className="text-sm mt-2" style={{ color: "hsl(152,100%,50%)" }}>
          Back to Predictions
        </Link>
      </div>
    );
  }

  const conf = Math.round(prediction.confidence * 100);
  const matchDate = new Date(prediction.match.startTime);
  const emoji = SPORT_EMOJIS[prediction.match.sport] ?? "🏟️";
  const isUpcoming = prediction.match.status === "upcoming";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-5 max-w-3xl"
    >
      {/* Back link */}
      <Link href="/predictions"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Predictions
      </Link>

      {/* Hero Card */}
      <div
        className="rounded-2xl overflow-hidden relative"
        style={{
          background: "linear-gradient(135deg, rgba(0,255,135,0.06) 0%, rgba(124,58,237,0.04) 100%)",
          border: "1px solid rgba(0,255,135,0.15)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.4), 0 0 60px rgba(0,255,135,0.05)",
        }}
      >
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(0,255,135,0.5), transparent)" }} />
        <div className="p-6">
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="text-2xl">{emoji}</span>
                <span className="text-xs font-bold tracking-widest uppercase px-2.5 py-1 rounded-lg"
                  style={{ background: "rgba(255,255,255,0.07)", color: "hsl(215,20%,65%)" }}>
                  {prediction.match.sport}
                </span>
                <span className="text-xs text-muted-foreground/60">{prediction.match.league}</span>
                {prediction.result && (
                  <span
                    className="text-xs font-bold px-2.5 py-1 rounded-lg"
                    style={
                      prediction.result === "correct"
                        ? { background: "rgba(0,255,135,0.12)", color: "hsl(152,100%,50%)", border: "1px solid rgba(0,255,135,0.25)" }
                        : { background: "rgba(255,60,60,0.12)", color: "hsl(0,84%,60%)", border: "1px solid rgba(255,60,60,0.25)" }
                    }
                  >
                    {prediction.result === "correct" ? "✓ Correct" : "✗ Incorrect"}
                  </span>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">
                {prediction.match.homeTeam}{" "}
                <span className="text-muted-foreground font-normal">vs</span>{" "}
                {prediction.match.awayTeam}
              </h1>
              {prediction.match.venue && (
                <p className="text-sm text-muted-foreground/60 mb-2">{prediction.match.venue}</p>
              )}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {matchDate.toLocaleDateString("en-GB", {
                  weekday: "long", day: "numeric", month: "long", year: "numeric",
                  hour: "2-digit", minute: "2-digit",
                })}
              </div>
            </div>
            {prediction.match.status === "finished" && prediction.match.homeScore !== null && (
              <div className="text-center">
                <div className="text-4xl font-mono font-bold">
                  <span>{prediction.match.homeScore}</span>
                  <span className="text-muted-foreground mx-2">—</span>
                  <span>{prediction.match.awayScore}</span>
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Final Score</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "AI Pick",
            value: prediction.outcome,
            color: "hsl(152,100%,50%)",
            icon: <Target className="h-4 w-4" />,
            accent: "rgba(0,255,135,0.1)",
            border: "rgba(0,255,135,0.2)",
          },
          {
            label: "Best Odds",
            value: prediction.odds,
            color: "hsl(43,96%,56%)",
            icon: <Zap className="h-4 w-4" />,
            accent: "rgba(245,193,64,0.08)",
            border: "rgba(245,193,64,0.2)",
          },
        ].map((m) => (
          <motion.div
            key={m.label}
            whileHover={{ y: -2 }}
            className="rounded-2xl p-4 flex flex-col gap-2"
            style={{ background: m.accent, border: `1px solid ${m.border}` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground">{m.label}</span>
              <span style={{ color: m.color }}>{m.icon}</span>
            </div>
            <div className="font-bold text-lg font-mono" style={{ color: m.color }}>{m.value}</div>
          </motion.div>
        ))}

        <motion.div
          whileHover={{ y: -2 }}
          className="rounded-2xl p-4 flex flex-col items-center justify-center"
          style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}
        >
          <span className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-2">Confidence</span>
          <ConfidenceRing value={prediction.confidence} />
        </motion.div>
      </div>

      {/* AI Reasoning */}
      <GlassCard>
        <div className="px-6 py-4 flex items-center gap-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="h-7 w-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(124,58,237,0.15)" }}>
            <Target className="h-3.5 w-3.5" style={{ color: "hsl(258,88%,66%)" }} />
          </div>
          <span className="font-bold text-sm">AI Reasoning</span>
        </div>
        <div className="p-6 space-y-5">
          <p className="text-sm text-muted-foreground leading-relaxed">{prediction.reasoning}</p>
          {prediction.keyFactors && (
            <div>
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Key Factors</div>
              <div className="flex flex-wrap gap-2">
                {prediction.keyFactors.split(", ").map((f, i) => (
                  <span
                    key={i}
                    className="text-xs px-3 py-1.5 rounded-xl font-medium"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "hsl(210,40%,85%)" }}
                  >
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Market Odds */}
      <MarketOddsPanel predictionId={prediction.id} />

      {/* Track a Bet */}
      {isUpcoming && (
        <GlassCard style={{ border: "1px solid rgba(0,255,135,0.12)" }}>
          <div className="px-6 py-4 flex items-center gap-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="h-7 w-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(0,255,135,0.12)" }}>
              <Zap className="h-3.5 w-3.5 text-primary" />
            </div>
            <span className="font-bold text-sm">Place a Bet</span>
          </div>
          <div className="p-6">
            {betSubmitted ? (
              <div className="flex items-center gap-3 text-primary">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-semibold">Bet tracked successfully!</span>
                <Link href="/bets" className="text-xs underline ml-auto text-muted-foreground hover:text-foreground transition-colors">
                  View in Bet Tracker
                </Link>
              </div>
            ) : (
              <form onSubmit={handleTrackBet} className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
                <div className="flex-1 w-full">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground block mb-2">
                    Stake Amount ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-mono text-sm">$</span>
                    <input
                      type="number" min="0.01" step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="100"
                      className="w-full pl-8 pr-4 py-3 rounded-xl text-sm font-mono focus:outline-none transition-all"
                      style={{
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "hsl(210,40%,96%)",
                      }}
                      onFocus={(e) => { e.target.style.borderColor = "rgba(0,255,135,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(0,255,135,0.08)"; }}
                      onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.boxShadow = "none"; }}
                    />
                  </div>
                  {betError && <p className="text-xs mt-1.5" style={{ color: "hsl(0,84%,60%)" }}>{betError}</p>}
                  {amount && parseFloat(amount) > 0 && (
                    <p className="text-xs mt-1.5 text-muted-foreground">
                      Potential return:{" "}
                      <span className="font-mono font-bold" style={{ color: "hsl(152,100%,50%)" }}>
                        ${(parseFloat(amount) * prediction.odds).toFixed(2)}
                      </span>
                      {" "}(+${((parseFloat(amount) * prediction.odds) - parseFloat(amount)).toFixed(2)} profit)
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={createBet.isPending}
                  className="px-6 py-3 rounded-xl text-sm font-bold transition-all duration-200 disabled:opacity-50 whitespace-nowrap"
                  style={{
                    background: "hsl(152,100%,50%)",
                    color: "hsl(222,47%,4%)",
                    boxShadow: "0 0 20px rgba(0,255,135,0.3)",
                  }}
                >
                  {createBet.isPending ? "Tracking..." : "Track Bet →"}
                </button>
              </form>
            )}
          </div>
        </GlassCard>
      )}
    </motion.div>
  );
}
