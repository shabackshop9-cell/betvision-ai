import { useState } from "react";
import { useParams, Link } from "wouter";
import {
  useGetPrediction,
  getGetPredictionQueryKey,
  useCreateBet,
  getListBetsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Target, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { MarketOddsPanel } from "@/components/market-odds-panel";

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 75 ? "bg-primary" : pct >= 60 ? "bg-yellow-400" : "bg-muted-foreground";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="font-mono font-bold text-lg w-12 text-right">{pct}%</span>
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
      <div className="space-y-4 animate-in fade-in duration-300">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!prediction) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Prediction Not Found</h2>
        <Link href="/predictions" className="text-primary hover:underline text-sm">Back to Predictions</Link>
      </div>
    );
  }

  const conf = Math.round(prediction.confidence * 100);
  const matchDate = new Date(prediction.match.startTime);

  return (
    <div className="space-y-6 max-w-3xl animate-in fade-in duration-500">
      <Link href="/predictions" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit">
        <ArrowLeft className="h-4 w-4" /> Back to Predictions
      </Link>

      <Card className="bg-card border-border overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-primary to-secondary" />
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="outline" className="uppercase tracking-wide text-xs">{prediction.match.sport}</Badge>
                <span className="text-xs text-muted-foreground">{prediction.match.league}</span>
                {prediction.result && (
                  <Badge
                    className={`text-xs ${prediction.result === "correct" ? "bg-primary/20 text-primary border-primary/30" : "bg-destructive/20 text-destructive border-destructive/30"}`}
                    variant="outline"
                  >
                    {prediction.result === "correct" ? "Correct" : "Incorrect"}
                  </Badge>
                )}
              </div>
              <h1 className="text-2xl font-bold">
                {prediction.match.homeTeam} <span className="text-muted-foreground">vs</span> {prediction.match.awayTeam}
              </h1>
              {prediction.match.venue && (
                <p className="text-sm text-muted-foreground mt-1">{prediction.match.venue}</p>
              )}
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                <Clock className="h-3 w-3" />
                {matchDate.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
            {prediction.match.status === "finished" && prediction.match.homeScore !== null && (
              <div className="text-center">
                <div className="text-3xl font-mono font-bold">
                  {prediction.match.homeScore} — {prediction.match.awayScore}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Final</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-card/50 border-border">
          <CardContent className="p-5">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">AI Pick</div>
            <div className="font-bold text-lg text-primary">{prediction.outcome}</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border">
          <CardContent className="p-5">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Odds</div>
            <div className="font-mono font-bold text-lg">{prediction.odds}</div>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border">
          <CardContent className="p-5">
            <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Confidence</div>
            <ConfidenceBar value={prediction.confidence} />
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader className="border-b border-border/50 pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            AI Reasoning
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">{prediction.reasoning}</p>
          {prediction.keyFactors && (
            <div className="pt-4 border-t border-border/50">
              <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Key Factors</div>
              <div className="flex flex-wrap gap-2">
                {prediction.keyFactors.split(", ").map((f, i) => (
                  <span key={i} className="text-xs bg-accent text-accent-foreground px-3 py-1 rounded-full border border-border">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <MarketOddsPanel predictionId={prediction.id} />

      {prediction.match.status === "upcoming" && (
        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-base">Track a Bet</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {betSubmitted ? (
              <div className="flex items-center gap-3 text-primary">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-medium">Bet tracked! View it in the Bet Tracker.</span>
                <Link href="/bets" className="text-sm underline ml-auto">Go to Bet Tracker</Link>
              </div>
            ) : (
              <form onSubmit={handleTrackBet} className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground uppercase tracking-wider block mb-2">
                    Stake Amount ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-mono">$</span>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="100"
                      className="w-full pl-7 pr-3 py-2 bg-muted border border-border rounded-md text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  {betError && <p className="text-xs text-destructive mt-1">{betError}</p>}
                  {amount && parseFloat(amount) > 0 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Potential return: <span className="font-mono text-primary">${(parseFloat(amount) * prediction.odds).toFixed(2)}</span>
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={createBet.isPending}
                  className="px-5 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:opacity-90 transition-opacity disabled:opacity-50 whitespace-nowrap"
                >
                  {createBet.isPending ? "Tracking..." : "Track Bet"}
                </button>
              </form>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
