import { useState } from "react";
import { useListPredictions, getListPredictionsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Target, ChevronRight, AlertCircle } from "lucide-react";

const SPORTS = ["All", "Football", "Basketball", "Tennis"];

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

export default function Predictions() {
  const [sport, setSport] = useState("All");

  const params = sport !== "All" ? { sport } : undefined;
  const { data: predictions, isLoading } = useListPredictions(params, {
    query: { queryKey: getListPredictionsQueryKey(params) },
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Predictions</h1>
        <p className="text-muted-foreground mt-1">All AI-generated signals ranked by confidence.</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {SPORTS.map((s) => (
          <button
            key={s}
            onClick={() => setSport(s)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all border ${
              sport === s
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : !predictions || predictions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <AlertCircle className="h-10 w-10 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No predictions found for this filter.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {predictions.map((pred) => {
            const conf = Math.round(pred.confidence * 100);
            const isHigh = conf >= 75;
            return (
              <Link key={pred.id} href={`/predictions/${pred.id}`}>
                <Card className="border-border hover:border-primary/40 transition-all cursor-pointer group bg-card/50">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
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
                        </div>
                        <h3 className="font-semibold">
                          {pred.match.homeTeam} <span className="text-muted-foreground">vs</span> {pred.match.awayTeam}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Pick: <span className="text-foreground font-medium">{pred.outcome}</span>
                          <span className="mx-2 text-border">|</span>
                          Odds: <span className="font-mono">{pred.odds}</span>
                        </p>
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
