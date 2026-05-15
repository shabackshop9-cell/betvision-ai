import { useGetMarketOdds, getGetMarketOddsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, Minus, Zap, AlertTriangle, Info } from "lucide-react";

const VALUE_CONFIG = {
  strong: { label: "Strong Value", color: "text-primary", bg: "bg-primary/10 border-primary/30", bar: "bg-primary" },
  moderate: { label: "Moderate Value", color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/30", bar: "bg-yellow-400" },
  weak: { label: "Weak Value", color: "text-muted-foreground", bg: "bg-muted border-border", bar: "bg-muted-foreground" },
  negative: { label: "No Value", color: "text-destructive", bg: "bg-destructive/10 border-destructive/30", bar: "bg-destructive" },
};

function MovementIcon({ movement }: { movement: "up" | "down" | "none" }) {
  if (movement === "up") return <TrendingUp className="h-3 w-3 text-primary" />;
  if (movement === "down") return <TrendingDown className="h-3 w-3 text-destructive" />;
  return <Minus className="h-3 w-3 text-muted-foreground/50" />;
}

function OddsBar({ odds, best, worst }: { odds: number; best: number; worst: number }) {
  const range = best - worst || 0.01;
  const pct = Math.round(((odds - worst) / range) * 100);
  return (
    <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
      <div className="h-full bg-primary/50 rounded-full" style={{ width: `${pct}%` }} />
    </div>
  );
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
      <Card className="bg-card border-border">
        <CardHeader className="border-b border-border/50 pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="h-4 w-4 text-yellow-400" />
            Live Market Odds
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full rounded" />)}
        </CardContent>
      </Card>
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
    <Card className="bg-card border-border overflow-hidden">
      <CardHeader className="border-b border-border/50 pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="h-4 w-4 text-yellow-400" />
            Live Market Odds
          </CardTitle>
          <span className="text-xs text-muted-foreground font-mono">
            Refreshed {new Date(data.lastUpdated).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Value summary banner */}
        <div className={`flex items-center justify-between rounded-lg px-4 py-3 border ${cfg.bg}`}>
          <div>
            <div className={`text-sm font-semibold ${cfg.color}`}>{cfg.label}</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              AI: {aiImplied}% implied vs best market: {Math.round(data.bookmakers[0].impliedProbability * 100 * 10) / 10}%
            </div>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-mono font-bold ${cfg.color}`}>
              {edgePct >= 0 ? "+" : ""}{edgePct}%
            </div>
            <div className="text-xs text-muted-foreground">Edge</div>
          </div>
        </div>

        {/* Key metrics row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-muted/40 rounded-lg p-3 text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Best Odds</div>
            <div className="font-mono font-bold text-lg">{data.bestOdds}</div>
            <div className="text-xs text-muted-foreground">{data.bestBook}</div>
          </div>
          <div className="bg-muted/40 rounded-lg p-3 text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Opening</div>
            <div className="font-mono font-bold text-lg">{data.openingOdds}</div>
            <div className={`text-xs ${openingDiff > 0 ? "text-primary" : openingDiff < 0 ? "text-destructive" : "text-muted-foreground"}`}>
              {openingDiff > 0 ? "+" : ""}{openingDiff !== 0 ? openingDiff : "—"}
            </div>
          </div>
          <div className="bg-muted/40 rounded-lg p-3 text-center">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">AI Prob</div>
            <div className="font-mono font-bold text-lg">{aiImplied}%</div>
            <div className="text-xs text-muted-foreground">Confidence</div>
          </div>
        </div>

        {/* Bookmaker lines table */}
        <div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Bookmaker Lines</div>
          <div className="space-y-2">
            {data.bookmakers.map((book, i) => {
              const isBest = book.odds === bestOdds;
              const impliedPct = Math.round(book.impliedProbability * 100 * 10) / 10;
              return (
                <div
                  key={book.name}
                  className={`flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors ${
                    isBest
                      ? "bg-primary/8 border border-primary/20"
                      : "bg-muted/30 border border-transparent"
                  }`}
                >
                  <div className="w-28 flex items-center gap-1.5 shrink-0">
                    <span className={`text-sm font-medium ${isBest ? "text-foreground" : "text-muted-foreground"}`}>
                      {book.name}
                    </span>
                    {book.isSharp && (
                      <span className="text-xs bg-secondary/20 text-secondary border border-secondary/30 px-1 rounded font-mono">S</span>
                    )}
                  </div>
                  <OddsBar odds={book.odds} best={bestOdds} worst={worstOdds} />
                  <div className="flex items-center gap-2 shrink-0">
                    <MovementIcon movement={book.movement} />
                    <span className={`font-mono text-sm font-semibold w-10 text-right ${isBest ? "text-primary" : "text-foreground"}`}>
                      {book.odds}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground w-12 text-right">
                      {impliedPct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI probability marker */}
        <div className="pt-2 border-t border-border/50">
          <div className="relative">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
              <span>Market Range</span>
              <span>AI Probability vs Market</span>
            </div>
            <div className="relative h-2 bg-muted rounded-full overflow-hidden">
              {/* market range bar */}
              {(() => {
                const minProb = Math.min(...data.bookmakers.map((b) => b.impliedProbability));
                const maxProb = Math.max(...data.bookmakers.map((b) => b.impliedProbability));
                const scale = 0.97 - 0.03;
                const left = Math.round(((minProb - 0.03) / scale) * 100);
                const width = Math.round(((maxProb - minProb) / scale) * 100);
                const aiPos = Math.round(((data.aiProbability - 0.03) / scale) * 100);
                return (
                  <>
                    <div
                      className="absolute h-full bg-border/80 rounded-full"
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                    <div
                      className="absolute h-full w-0.5 bg-primary"
                      style={{ left: `${Math.min(Math.max(aiPos, 0), 98)}%` }}
                    />
                  </>
                );
              })()}
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Worst odds</span>
              <span className="text-primary">AI: {aiImplied}%</span>
              <span>Best odds</span>
            </div>
          </div>
        </div>

        {/* Info note */}
        <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-3">
          <Info className="h-3 w-3 shrink-0 mt-0.5" />
          <span>
            Sharp books (S) like Pinnacle and Betfair set the sharpest lines and are most indicative of true market probability. 
            A positive edge means the AI assigns higher probability than the market implies — seek the highest odds available.
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
