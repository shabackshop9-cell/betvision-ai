import { useState } from "react";
import {
  useListPredictions,
  getListPredictionsQueryKey,
  useGetValueBets,
  getGetValueBetsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ChevronRight, AlertCircle, Zap, TrendingUp } from "lucide-react";

const SPORTS = ["All", "Football", "Basketball", "Tennis"];

const VALUE_CONFIG = {
  strong: { label: "Strong Value", color: "text-primary", bg: "bg-primary/10 border-primary/30" },
  moderate: { label: "Moderate Value", color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/30" },
  weak: { label: "Weak Value", color: "text-muted-foreground", bg: "bg-muted/60 border-border" },
  negative: { label: "No Value", color: "text-destructive", bg: "bg-destructive/10 border-destructive/30" },
} as const;

type ViewMode = "all" | "value";
type ValueRating = "all" | "strong" | "moderate" | "weak" | "negative";

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 75 ? "bg-primary" : pct >= 60 ? "bg-yellow-400" : "bg-muted-foreground";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="font-mono text-xs w-8 text-right">{pct}%</span>
    </div>
  );
}

function ValueEdgePill({ rating, edge }: { rating: keyof typeof VALUE_CONFIG; edge: number }) {
  const cfg = VALUE_CONFIG[rating];
  return (
    <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs font-medium ${cfg.bg} ${cfg.color}`}>
      <Zap className="h-3 w-3" />
      <span>{edge >= 0 ? "+" : ""}{Math.round(edge * 100 * 10) / 10}%</span>
      <span className="opacity-70 font-normal">{cfg.label}</span>
    </div>
  );
}

export default function Predictions() {
  const [sport, setSport] = useState("All");
  const [view, setView] = useState<ViewMode>("all");
  const [ratingFilter, setRatingFilter] = useState<ValueRating>("all");

  // Standard predictions list
  const allParams = sport !== "All" ? { sport } : undefined;
  const { data: predictions, isLoading: loadingAll } = useListPredictions(allParams, {
    query: { queryKey: getListPredictionsQueryKey(allParams), enabled: view === "all" },
  });

  // Value bets list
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
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Predictions</h1>
          <p className="text-muted-foreground mt-1">
            {view === "value"
              ? "Predictions ranked by market value edge — biggest edge first."
              : "All AI-generated signals ranked by confidence."}
          </p>
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 bg-muted/40 border border-border rounded-lg p-1">
          <button
            onClick={() => setView("all")}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
              view === "all" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All Predictions
          </button>
          <button
            onClick={() => setView("value")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
              view === "value"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            Value Bets
          </button>
        </div>
      </div>

      {/* Filter row */}
      <div className="flex gap-2 flex-wrap items-center">
        <div className="flex gap-2 flex-wrap">
          {SPORTS.map((s) => (
            <button
              key={s}
              onClick={() => setSport(s)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all border ${
                sport === s
                  ? "bg-card text-foreground border-foreground/30"
                  : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {view === "value" && (
          <>
            <div className="w-px h-5 bg-border mx-1" />
            {(["all", "strong", "moderate", "weak", "negative"] as const).map((r) => {
              const cfg = r === "all" ? null : VALUE_CONFIG[r];
              return (
                <button
                  key={r}
                  onClick={() => setRatingFilter(r)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all border ${
                    ratingFilter === r
                      ? r === "all"
                        ? "bg-card text-foreground border-foreground/30"
                        : `border ${cfg!.bg} ${cfg!.color}`
                      : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                  }`}
                >
                  {r === "all" ? "All Ratings" : cfg!.label}
                </button>
              );
            })}
          </>
        )}
      </div>

      {/* Value mode summary bar */}
      {view === "value" && !isLoading && valueBets && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(["strong", "moderate", "weak", "negative"] as const).map((rating) => {
            const count = valueBets.filter((v) => v.valueRating === rating).length;
            const cfg = VALUE_CONFIG[rating];
            return (
              <button
                key={rating}
                onClick={() => setRatingFilter(ratingFilter === rating ? "all" : rating)}
                className={`rounded-lg p-3 border text-left transition-all ${
                  ratingFilter === rating ? cfg.bg : "bg-card/30 border-border/50 hover:border-border"
                }`}
              >
                <div className={`text-2xl font-mono font-bold ${ratingFilter === rating ? cfg.color : "text-foreground"}`}>
                  {count}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">{cfg.label}</div>
              </button>
            );
          })}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}
        </div>
      ) : !data || data.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <AlertCircle className="h-10 w-10 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No predictions found for this filter.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {data.map((pred) => {
            const conf = Math.round(pred.confidence * 100);
            const isHigh = conf >= 75;
            const hasValue = "valueEdge" in pred;

            return (
              <Link key={pred.id} href={`/predictions/${pred.id}`}>
                <Card className={`border-border hover:border-primary/40 transition-all cursor-pointer group bg-card/50 ${hasValue && "valueRating" in pred && pred.valueRating === "strong" ? "border-primary/20" : ""}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <Badge variant="outline" className="text-xs uppercase tracking-wide">
                            {pred.match.sport}
                          </Badge>
                          <span className="text-xs text-muted-foreground truncate">{pred.match.league}</span>
                          {pred.result && (
                            <Badge
                              className={`text-xs ${pred.result === "correct" ? "bg-primary/20 text-primary border-primary/30" : "bg-destructive/20 text-destructive border-destructive/30"}`}
                              variant="outline"
                            >
                              {pred.result === "correct" ? "Correct" : "Incorrect"}
                            </Badge>
                          )}
                          {hasValue && "valueRating" in pred && "valueEdge" in pred && (
                            <ValueEdgePill
                              rating={pred.valueRating as keyof typeof VALUE_CONFIG}
                              edge={pred.valueEdge as number}
                            />
                          )}
                        </div>
                        <h3 className="font-semibold">
                          {pred.match.homeTeam} <span className="text-muted-foreground">vs</span> {pred.match.awayTeam}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-0.5 flex-wrap">
                          <span>Pick: <span className="text-foreground font-medium">{pred.outcome}</span></span>
                          <span className="text-border">|</span>
                          <span>AI Odds: <span className="font-mono">{pred.odds}</span></span>
                          {hasValue && "bestOdds" in pred && (
                            <>
                              <span className="text-border">|</span>
                              <span className="flex items-center gap-1">
                                <TrendingUp className="h-3 w-3 text-primary" />
                                Best: <span className="font-mono text-primary">{(pred as any).bestOdds}</span>
                                <span className="text-muted-foreground/60">@ {(pred as any).bestBook}</span>
                              </span>
                            </>
                          )}
                        </div>
                        <div className="mt-2 max-w-xs">
                          <ConfidenceBar value={pred.confidence} />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className={`text-2xl font-mono font-bold ${isHigh ? "text-primary" : "text-foreground"}`}>
                            {conf}%
                          </div>
                          <div className="text-xs text-muted-foreground uppercase tracking-widest">Confidence</div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
