import {
  useGetDashboardSummary, getGetDashboardSummaryQueryKey,
  useGetPerformanceByMonth, getGetPerformanceByMonthQueryKey,
  useGetSportBreakdown, getGetSportBreakdownQueryKey,
} from "@workspace/api-client-react";
import { PnlCalendar } from "@/components/pnl-calendar";
import { motion } from "framer-motion";
import { useLanguage } from "@/i18n";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell,
} from "recharts";

const NEON = "hsl(152,100%,50%)";
const PURPLE = "hsl(258,88%,66%)";
const GOLD = "hsl(43,96%,56%)";
const RED = "hsl(0,84%,60%)";
const MUTED = "hsl(215,20%,40%)";

function GlassCard({ children, className = "", style = {} }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`rounded-2xl overflow-hidden ${className}`}
      style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", ...style }}>
      {children}
    </div>
  );
}

function CardHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
      {children}
    </div>
  );
}

function StatCard({ label, value, sub, color, delay = 0 }: { label: string; value: string; sub?: string; color?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, type: "spring", bounce: 0.3 }}
      whileHover={{ y: -2 }}
      className="rounded-2xl p-5"
      style={{
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.07)",
        boxShadow: color ? `0 0 30px ${color}18` : "none",
        transition: "box-shadow 0.3s ease",
      }}
    >
      <div className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground mb-2">{label}</div>
      <div className="text-2xl font-mono font-bold" style={{ color: color ?? "hsl(210,40%,90%)" }}>{value}</div>
      {sub && <div className="text-xs text-muted-foreground/70 mt-1.5">{sub}</div>}
    </motion.div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl p-3 text-sm shadow-2xl"
      style={{ background: "hsl(222,40%,8%)", border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(16px)" }}>
      <p className="text-muted-foreground mb-2 font-mono text-xs">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.name} className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
          <span className="font-mono font-bold" style={{ color: entry.color }}>
            {entry.name === "profit" ? (entry.value >= 0 ? "+" : "") + "$" + entry.value.toFixed(2) : entry.value}
          </span>
          <span className="text-muted-foreground/70 capitalize text-xs">{entry.name}</span>
        </div>
      ))}
    </div>
  );
}

export default function Analytics() {
  const { tr } = useLanguage();
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary({
    query: { queryKey: getGetDashboardSummaryQueryKey() },
  });
  const { data: performance, isLoading: loadingPerf } = useGetPerformanceByMonth({
    query: { queryKey: getGetPerformanceByMonthQueryKey() },
  });
  const { data: sportBreakdown, isLoading: loadingSport } = useGetSportBreakdown({
    query: { queryKey: getGetSportBreakdownQueryKey() },
  });

  const chartData = performance?.map((p) => ({ ...p, month: p.month.slice(0, 7) })) ?? [];

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-1">
          <div className="h-1 w-5 rounded-full bg-primary" style={{ boxShadow: "0 0 8px rgba(0,255,135,0.8)" }} />
          <span className="text-xs font-semibold tracking-widest uppercase text-primary">{tr.analytics.label}</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{tr.analytics.performanceHub}</h1>
        <p className="text-muted-foreground mt-1 text-sm">{tr.analytics.subtitle}</p>
      </motion.div>

      {/* Stats Grid */}
      {loadingSummary ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="h-24 rounded-2xl skeleton-shimmer" />)}
        </div>
      ) : summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label={tr.analytics.totalProfit} value={`$${summary.totalProfit.toFixed(2)}`}
            sub={`${tr.analytics.wagered} $${summary.totalWagered.toFixed(0)}`}
            color={summary.totalProfit >= 0 ? NEON : RED} delay={0} />
          <StatCard label={tr.analytics.roi} value={`${summary.roi.toFixed(1)}%`}
            color={summary.roi >= 0 ? NEON : RED} delay={0.05} />
          <StatCard label={tr.analytics.winRate} value={`${summary.winRate.toFixed(1)}%`}
            sub={`${summary.wonBets}W / ${summary.lostBets}L`}
            color={GOLD} delay={0.1} />
          <StatCard label={tr.analytics.aiAccuracy} value={`${summary.aiAccuracy.toFixed(1)}%`}
            color={PURPLE} delay={0.15} />
          <StatCard label={tr.analytics.totalBets} value={`${summary.totalBets}`}
            sub={`${summary.pendingBets} ${tr.analytics.pending}`} delay={0.2} />
          <StatCard label={tr.analytics.currentStreak} value={`${summary.currentStreak > 0 ? "+" : ""}${summary.currentStreak}`}
            color={summary.currentStreak > 0 ? NEON : summary.currentStreak < 0 ? RED : undefined} delay={0.25} />
          <StatCard label={tr.analytics.bestStreak} value={`+${summary.bestStreak}`} color={NEON} delay={0.3} />
          <StatCard label={tr.analytics.avgBetSize}
            value={`$${summary.totalBets > 0 ? (summary.totalWagered / summary.totalBets).toFixed(2) : "0"}`}
            delay={0.35} />
        </div>
      )}

      {/* Monthly Profit Chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <GlassCard>
          <CardHeader>
            <h3 className="font-bold text-sm">{tr.analytics.monthlyProfit}</h3>
          </CardHeader>
          <div className="p-6">
            {loadingPerf ? (
              <div className="h-52 rounded-xl skeleton-shimmer" />
            ) : chartData.length === 0 ? (
              <div className="flex items-center justify-center h-52 text-muted-foreground text-sm">{tr.analytics.noData}</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={NEON} stopOpacity={0.25} />
                      <stop offset="100%" stopColor={NEON} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: MUTED, fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: MUTED, fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,255,255,0.08)", strokeWidth: 1 }} />
                  <Area type="monotone" dataKey="profit" stroke={NEON} strokeWidth={2.5}
                    fill="url(#profitGrad)" dot={false}
                    activeDot={{ r: 5, fill: NEON, strokeWidth: 0, filter: `drop-shadow(0 0 6px ${NEON})` }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>
      </motion.div>

      {/* P&L Calendar */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <PnlCalendar />
      </motion.div>

      {/* Bets per Month + Sport Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <GlassCard className="h-full">
            <CardHeader>
              <h3 className="font-bold text-sm">{tr.analytics.winsLosses}</h3>
            </CardHeader>
            <div className="p-6">
              {loadingPerf ? (
                <div className="h-44 rounded-xl skeleton-shimmer" />
              ) : chartData.length === 0 ? (
                <div className="flex items-center justify-center h-44 text-muted-foreground text-sm">{tr.analytics.noData}</div>
              ) : (
                <ResponsiveContainer width="100%" height={190}>
                  <BarChart data={chartData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: MUTED, fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: MUTED, fontSize: 11, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                    <Bar dataKey="wins" radius={[4, 4, 0, 0]}>
                      {chartData.map((_, i) => <Cell key={i} fill={NEON} fillOpacity={0.8} />)}
                    </Bar>
                    <Bar dataKey="losses" radius={[4, 4, 0, 0]}>
                      {chartData.map((_, i) => <Cell key={i} fill={RED} fillOpacity={0.8} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
              <div className="flex items-center gap-4 mt-2 justify-end">
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-sm" style={{ background: NEON }} />
                  <span className="text-xs text-muted-foreground">{tr.analytics.wins}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-sm" style={{ background: RED }} />
                  <span className="text-xs text-muted-foreground">{tr.analytics.losses}</span>
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <GlassCard className="h-full">
            <CardHeader>
              <h3 className="font-bold text-sm">{tr.analytics.sportBreakdown}</h3>
            </CardHeader>
            <div className="p-4">
              {loadingSport ? (
                <div className="h-44 rounded-xl skeleton-shimmer" />
              ) : !sportBreakdown || sportBreakdown.length === 0 ? (
                <div className="flex items-center justify-center h-44 text-muted-foreground text-sm">{tr.analytics.noData}</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[10px] text-muted-foreground/60 uppercase tracking-widest"
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                      {[tr.analytics.sport, tr.analytics.bets, tr.analytics.winPct, tr.analytics.profit, tr.analytics.aiPct].map((h, i) => (
                        <th key={h} className={`py-3 font-semibold ${i === 0 ? "text-left" : "text-right"}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sportBreakdown.map((s, i) => (
                      <motion.tr
                        key={s.sport}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + i * 0.07 }}
                        className="transition-colors"
                        style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                      >
                        <td className="py-3.5 font-semibold text-sm">
                          <span className="flex items-center gap-2">
                            <span>{s.sport === "Football" ? "⚽" : s.sport === "Basketball" ? "🏀" : "🎾"}</span>
                            {s.sport}
                          </span>
                        </td>
                        <td className="text-right font-mono py-3.5 text-muted-foreground">{s.bets}</td>
                        <td className="text-right font-mono py-3.5">
                          <span className="font-bold" style={{ color: s.winRate >= 50 ? NEON : RED }}>{s.winRate.toFixed(1)}%</span>
                        </td>
                        <td className="text-right font-mono py-3.5">
                          <span className="font-bold" style={{ color: s.profit >= 0 ? NEON : RED }}>
                            {s.profit >= 0 ? "+" : ""}${s.profit.toFixed(2)}
                          </span>
                        </td>
                        <td className="text-right font-mono py-3.5">
                          <span style={{ color: PURPLE }}>{s.aiAccuracy.toFixed(1)}%</span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}
