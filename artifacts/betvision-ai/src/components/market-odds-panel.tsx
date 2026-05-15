import { useGetMarketOdds, getGetMarketOddsQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Zap, Info } from "lucide-react";

const VALUE_CONFIG = {
  strong: { label: "Strong Value", color: "hsl(152,100%,50%)", bg: "rgba(0,255,135,0.08)", border: "rgba(0,255,135,0.25)", bar: "hsl(152,100%,50%)" },
  moderate: { label: "Moderate Value", color: "#F5C140", bg: "rgba(245,193,64,0.08)", border: "rgba(245,193,64,0.25)", bar: "#F5C140" },
  weak: { label: "Weak Value", color: "hsl(215,20%,55%)", bg: "rgba(255,255,255,0.04)", border: "rgba(255,255,255,0.1)", bar: "hsl(215,20%,55%)" },
  negative: { label: "No Value", color: "hsl(0,84%,60%)", bg: "rgba(255,60,60,0.08)", border: "rgba(255,60,60,0.2)", bar: "hsl(0,84%,60%)" },
};

function MovementIcon({ movement }: { movement: "up" | "down" | "none" }) {
  if (movement === "up") return <TrendingUp className="h-3 w-3" style={{ color: "hsl(152,100%,50%)" }} />;
  if (movement === "down") return <TrendingDown className="h-3 w-3" style={{ color: "hsl(0,84%,60%)" }} />;
  return <Minus className="h-3 w-3 text-muted-foreground/30" />;
}

interface MarketOddsPanelProps {
  predictionId: number;
}

export function MarketOddsPanel({ predictionId }: MarketOddsPanelProps) {
  const { data, isLoading } = useGetMarketOdds(predictionId, {
    query: {
      enabled: !!predictionId,
      queryKey: getGetMarketOddsQueryKey(predictionId),
      refetchInterval: 30000,
    },
  });

  if (isLoading) {
    return (
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4" style={{ color: "#F5C140" }} />
            <span className="font-bold text-sm">Live Market Odds</span>
          </div>
        </div>
        <div className="p-6 space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-10 rounded-xl skeleton-shimmer" />)}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const cfg = VALUE_CONFIG[data.valueRating];
  const bestOdds = Math.max(...data.bookmakers.map((b) => b.odds));
  const worstOdds = Math.min(...data.bookmakers.map((b) => b.odds));
  const aiImplied = Math.round(data.aiProbability * 100 * 10) / 10;
  const edgePct = Math.round(data.valueEdge * 100 * 10) / 10;
  const openingDiff = Math.round((data.bestOdds - data.openingOdds) * 100) / 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, type: "spring", bounce: 0.2 }}
      className="rounded-2xl overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {/* Header */}
      <div className="px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(245,193,64,0.12)" }}>
            <Zap className="h-3.5 w-3.5" style={{ color: "#F5C140" }} />
          </div>
          <span className="font-bold text-sm">Live Market Odds</span>
          <span className="h-1.5 w-1.5 rounded-full bg-primary live-pulse inline-block ml-1" />
        </div>
        <span className="text-xs text-muted-foreground/60 font-mono">
          {new Date(data.lastUpdated).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>

      <div className="p-6 space-y-6">
        {/* Value Banner */}
        <div className="rounded-2xl px-5 py-4 flex items-center justify-between"
          style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
          <div>
            <div className="font-bold text-sm mb-1" style={{ color: cfg.color }}>{cfg.label}</div>
            <div className="text-xs text-muted-foreground/70">
              AI: {aiImplied}% implied · Market best: {Math.round(data.bookmakers[0]?.impliedProbability * 100 * 10) / 10}%
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-mono font-bold" style={{ color: cfg.color, textShadow: `0 0 20px ${cfg.color}66` }}>
              {edgePct >= 0 ? "+" : ""}{edgePct}%
            </div>
            <div className="text-[10px] tracking-widest text-muted-foreground uppercase">Edge</div>
          </div>
        </div>

        {/* Key metrics */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Best Odds", value: data.bestOdds, sub: data.bestBook },
            { label: "Opening", value: data.openingOdds, sub: openingDiff !== 0 ? `${openingDiff > 0 ? "+" : ""}${openingDiff}` : "—", subColor: openingDiff > 0 ? "hsl(152,100%,50%)" : openingDiff < 0 ? "hsl(0,84%,60%)" : undefined },
            { label: "AI Prob", value: `${aiImplied}%`, sub: "Confidence" },
          ].map((m) => (
            <div key={m.label} className="rounded-xl p-3.5 text-center"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-2">{m.label}</div>
              <div className="font-mono font-bold text-lg">{m.value}</div>
              <div className="text-xs mt-1" style={{ color: m.subColor ?? "hsl(215,20%,50%)" }}>{m.sub}</div>
            </div>
          ))}
        </div>

        {/* Bookmaker Lines */}
        <div>
          <div className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-3">Bookmaker Lines</div>
          <div className="space-y-2">
            {data.bookmakers.map((book, i) => {
              const isBest = book.odds === bestOdds;
              const range = bestOdds - worstOdds || 0.01;
              const barPct = Math.round(((book.odds - worstOdds) / range) * 100);
              const impliedPct = Math.round(book.impliedProbability * 100 * 10) / 10;
              return (
                <motion.div
                  key={book.name}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200"
                  style={{
                    background: isBest ? "rgba(0,255,135,0.06)" : "rgba(255,255,255,0.03)",
                    border: isBest ? "1px solid rgba(0,255,135,0.2)" : "1px solid rgba(255,255,255,0.05)",
                    boxShadow: isBest ? "0 0 20px rgba(0,255,135,0.05)" : "none",
                  }}
                >
                  <div className="w-28 flex items-center gap-1.5 shrink-0">
                    <span className="text-sm font-semibold" style={{ color: isBest ? "hsl(210,40%,96%)" : "hsl(215,20%,55%)" }}>
                      {book.name}
                    </span>
                    {book.isSharp && (
                      <span className="text-[9px] font-bold px-1 py-0.5 rounded"
                        style={{ background: "rgba(124,58,237,0.15)", color: "hsl(258,88%,66%)", border: "1px solid rgba(124,58,237,0.25)" }}>
                        SHARP
                      </span>
                    )}
                  </div>
                  <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                    <div className="h-full rounded-full"
                      style={{
                        width: `${barPct}%`,
                        background: isBest ? "hsl(152,100%,50%)" : "rgba(255,255,255,0.2)",
                        boxShadow: isBest ? "0 0 8px rgba(0,255,135,0.5)" : "none",
                        transition: "width 0.8s ease",
                      }} />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <MovementIcon movement={book.movement} />
                    <span className="font-mono text-sm font-bold w-10 text-right"
                      style={{ color: isBest ? "hsl(152,100%,50%)" : "hsl(210,40%,80%)" }}>
                      {book.odds}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground w-12 text-right">{impliedPct}%</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* AI Probability vs Market bar */}
        <div className="pt-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>Market Range</span>
            <span className="font-semibold" style={{ color: "hsl(152,100%,50%)" }}>AI: {aiImplied}% probability</span>
          </div>
          <div className="relative h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
            {(() => {
              const minP = Math.min(...data.bookmakers.map((b) => b.impliedProbability));
              const maxP = Math.max(...data.bookmakers.map((b) => b.impliedProbability));
              const scale = 0.97 - 0.03;
              const left = Math.round(((minP - 0.03) / scale) * 100);
              const width = Math.round(((maxP - minP) / scale) * 100);
              const aiPos = Math.min(Math.max(Math.round(((data.aiProbability - 0.03) / scale) * 100), 1), 98);
              return (
                <>
                  <div className="absolute h-full rounded-full" style={{ left: `${left}%`, width: `${width}%`, background: "rgba(255,255,255,0.12)" }} />
                  <div className="absolute h-full w-0.5 rounded-full"
                    style={{ left: `${aiPos}%`, background: "hsl(152,100%,50%)", boxShadow: "0 0 8px rgba(0,255,135,0.8)" }} />
                </>
              );
            })()}
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1.5">
            <span>Worst</span>
            <span>Best</span>
          </div>
        </div>

        {/* Info */}
        <div className="flex items-start gap-2.5 text-xs text-muted-foreground rounded-xl p-3.5"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-muted-foreground/50" />
          <span className="leading-relaxed">
            Sharp books (Pinnacle, Betfair) set the sharpest lines and best indicate true market probability. Positive edge = AI assigns higher probability than the market — seek highest available odds.
          </span>
        </div>
      </div>
    </motion.div>
  );
}
