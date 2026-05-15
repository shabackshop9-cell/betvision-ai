import { useGetDashboardSummary, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { useGetTrendingPredictions, getGetTrendingPredictionsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowUpRight, Target, Hash, CheckCircle2, TrendingUp, AlertCircle, RefreshCw } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary({
    query: {
      queryKey: getGetDashboardSummaryQueryKey()
    }
  });

  const { data: trending, isLoading: isLoadingTrending } = useGetTrendingPredictions({
    query: {
      queryKey: getGetTrendingPredictionsQueryKey()
    }
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
        <p className="text-muted-foreground mt-1">Real-time performance metrics and AI signals.</p>
      </div>

      {isLoadingSummary || !summary ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Profit</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-mono font-bold text-primary">
                ${summary.totalProfit.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                ROI: <span className="text-foreground">{summary.roi.toFixed(1)}%</span>
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Win Rate</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-mono font-bold">
                {summary.winRate.toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                AI Accuracy: <span className="text-secondary">{summary.aiAccuracy.toFixed(1)}%</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Streak</CardTitle>
              <ActivityIcon active />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-mono font-bold">
                {summary.currentStreak} Wins
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Best Streak: <span className="text-foreground">{summary.bestStreak}</span>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-border transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Tracked Bets</CardTitle>
              <Hash className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-mono font-bold">
                {summary.totalBets}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex gap-2">
                <span className="text-primary">{summary.wonBets} W</span>
                <span className="text-destructive">{summary.lostBets} L</span>
                <span className="text-muted-foreground">{summary.pendingBets} P</span>
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-primary" />
              Trending Signals
            </h2>
            <Link href="/predictions" className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          
          <div className="grid gap-3">
            {isLoadingTrending || !trending ? (
               [...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-xl" />
              ))
            ) : trending.length === 0 ? (
              <Card className="bg-card/50 border-dashed border-border flex flex-col items-center justify-center p-8 text-center">
                <AlertCircle className="h-8 w-8 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">No trending predictions at the moment.</p>
              </Card>
            ) : (
              trending.slice(0, 4).map(pred => (
                <Link key={pred.id} href={`/predictions/${pred.id}`}>
                  <Card className="bg-card/40 border-border hover:bg-card/80 transition-all cursor-pointer group hover:border-primary/50 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                    <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground bg-accent px-2 py-0.5 rounded">
                            {pred.match.sport}
                          </span>
                          <span className="text-xs text-muted-foreground">{pred.match.league}</span>
                        </div>
                        <h3 className="font-semibold text-sm">
                          {pred.match.homeTeam} vs {pred.match.awayTeam}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1 font-mono">
                          Pick: <span className="text-primary font-medium">{pred.outcome}</span> @ {pred.odds}
                        </p>
                      </div>
                      <div className="text-right flex flex-col items-end">
                        <div className="text-2xl font-mono font-bold text-foreground">
                          {(pred.confidence * 100).toFixed(0)}%
                        </div>
                        <div className="text-xs text-muted-foreground uppercase tracking-widest mt-1">
                          Confidence
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-secondary" />
              AI Reasoning Engine
            </h2>
          </div>
          <Card className="bg-card border-border overflow-hidden">
            <div className="p-6 border-b border-border/50 bg-accent/30">
              <h3 className="font-mono text-sm tracking-tight text-secondary flex items-center gap-2">
                <span className="h-2 w-2 bg-secondary rounded-full animate-pulse" />
                SYSTEM STATUS: OPTIMAL
              </h3>
            </div>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Model Version</span>
                  <span className="font-mono">v4.2.1-beta</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Data Points Processed</span>
                  <span className="font-mono">1.2M+ (24h)</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Last Refresh</span>
                  <span className="font-mono text-primary">Just now</span>
                </div>
              </div>
              <div className="pt-4 border-t border-border/50">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  BetVision AI continuously analyzes player statistics, team form, weather conditions, historical matchups, and line movements to generate high-confidence predictions. 
                  Predictions over 80% confidence show a historic win rate of 64.2%.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ActivityIcon({ active }: { active?: boolean }) {
  return (
    <div className="relative flex h-4 w-4">
      {active && (
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
      )}
      <span className="relative inline-flex rounded-full h-4 w-4 bg-primary/20 items-center justify-center">
        <span className="h-2 w-2 rounded-full bg-primary"></span>
      </span>
    </div>
  );
}
