import {
  useGetDashboardSummary,
  getGetDashboardSummaryQueryKey,
  useGetPerformanceByMonth,
  getGetPerformanceByMonthQueryKey,
  useGetSportBreakdown,
  getGetSportBreakdownQueryKey,
} from "@workspace/api-client-react";
import { PnlCalendar } from "@/components/pnl-calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  Legend,
} from "recharts";

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <Card className="bg-card/50 border-border">
      <CardContent className="p-5">
        <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</div>
        <div className={`text-2xl font-mono font-bold ${color ?? "text-foreground"}`}>{value}</div>
        {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
      </CardContent>
    </Card>
  );
}

const CHART_COLORS = {
  primary: "hsl(142, 70%, 50%)",
  secondary: "hsl(270, 70%, 50%)",
  destructive: "hsl(0, 84%, 60%)",
  muted: "hsl(240, 5%, 65%)",
};

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-3 text-sm shadow-xl">
      <p className="text-muted-foreground mb-2 font-mono">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.name} className="flex items-center gap-2">
          <span style={{ color: entry.color }} className="font-mono font-semibold">
            {entry.name === "profit" ? (entry.value >= 0 ? "+" : "") + entry.value.toFixed(2) : entry.value}
          </span>
          <span className="text-muted-foreground capitalize">{entry.name}</span>
        </div>
      ))}
    </div>
  );
}

export default function Analytics() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() },
  });
  const { data: performance, isLoading: loadingPerf } = useGetPerformanceByMonth({
    query: { queryKey: getGetPerformanceByMonthQueryKey() },
  });
  const { data: sportBreakdown, isLoading: loadingSport } = useGetSportBreakdown({
    query: { queryKey: getGetSportBreakdownQueryKey() },
  });

  const chartData = performance?.map((p) => ({
    ...p,
    month: p.month.slice(0, 7),
  })) ?? [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">Deep performance metrics across all your tracked bets.</p>
      </div>

      {loadingSummary ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Profit" value={`$${summary.totalProfit.toFixed(2)}`} sub={`Wagered: $${summary.totalWagered.toFixed(0)}`} color={summary.totalProfit >= 0 ? "text-primary" : "text-destructive"} />
          <StatCard label="ROI" value={`${summary.roi.toFixed(1)}%`} color={summary.roi >= 0 ? "text-primary" : "text-destructive"} />
          <StatCard label="Win Rate" value={`${summary.winRate.toFixed(1)}%`} sub={`${summary.wonBets}W / ${summary.lostBets}L`} />
          <StatCard label="AI Accuracy" value={`${summary.aiAccuracy.toFixed(1)}%`} color="text-secondary" />
          <StatCard label="Total Bets" value={summary.totalBets} sub={`${summary.pendingBets} pending`} />
          <StatCard label="Current Streak" value={`${summary.currentStreak > 0 ? "+" : ""}${summary.currentStreak}`} color={summary.currentStreak > 0 ? "text-primary" : summary.currentStreak < 0 ? "text-destructive" : "text-foreground"} />
          <StatCard label="Best Streak" value={`+${summary.bestStreak}`} color="text-primary" />
          <StatCard label="Avg Bet Size" value={`$${summary.totalBets > 0 ? (summary.totalWagered / summary.totalBets).toFixed(2) : "0"}`} />
        </div>
      )}

      <Card className="bg-card border-border">
        <CardHeader className="border-b border-border/50 pb-4">
          <CardTitle className="text-base">Monthly Profit</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {loadingPerf ? (
            <Skeleton className="h-48 w-full rounded" />
          ) : chartData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 10%, 14%)" />
                <XAxis dataKey="month" tick={{ fill: CHART_COLORS.muted, fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: CHART_COLORS.muted, fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="profit" stroke={CHART_COLORS.primary} strokeWidth={2} fill="url(#profitGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <PnlCalendar />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-base">Bets per Month</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {loadingPerf ? (
              <Skeleton className="h-40 w-full rounded" />
            ) : chartData.length === 0 ? (
              <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">No data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={chartData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(240, 10%, 14%)" />
                  <XAxis dataKey="month" tick={{ fill: CHART_COLORS.muted, fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: CHART_COLORS.muted, fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="wins" fill={CHART_COLORS.primary} radius={[2, 2, 0, 0]} />
                  <Bar dataKey="losses" fill={CHART_COLORS.destructive} radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-base">Sport Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {loadingSport ? (
              <Skeleton className="h-40 w-full rounded" />
            ) : !sportBreakdown || sportBreakdown.length === 0 ? (
              <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">No data yet</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-muted-foreground uppercase tracking-wider border-b border-border/50">
                    <th className="text-left py-2 pb-3 font-medium">Sport</th>
                    <th className="text-right py-2 pb-3 font-medium">Bets</th>
                    <th className="text-right py-2 pb-3 font-medium">Win%</th>
                    <th className="text-right py-2 pb-3 font-medium">Profit</th>
                    <th className="text-right py-2 pb-3 font-medium">AI%</th>
                  </tr>
                </thead>
                <tbody>
                  {sportBreakdown.map((s, i) => (
                    <tr key={s.sport} className={`border-b border-border/30 last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}>
                      <td className="py-3 font-medium">{s.sport}</td>
                      <td className="text-right font-mono py-3 text-muted-foreground">{s.bets}</td>
                      <td className="text-right font-mono py-3">
                        <span className={s.winRate >= 50 ? "text-primary" : "text-destructive"}>{s.winRate.toFixed(1)}%</span>
                      </td>
                      <td className={`text-right font-mono py-3 ${s.profit >= 0 ? "text-primary" : "text-destructive"}`}>
                        {s.profit >= 0 ? "+" : ""}{s.profit.toFixed(2)}
                      </td>
                      <td className="text-right font-mono py-3 text-secondary">{s.aiAccuracy.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
