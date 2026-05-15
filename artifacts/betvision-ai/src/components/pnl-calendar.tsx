import { useState, useMemo } from "react";
import { useGetDailyPnl, getGetDailyPnlQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface DayData {
  date: string;
  profit: number;
  bets: number;
  wins: number;
  losses: number;
}

function getCellStyle(profit: number, maxAbs: number): React.CSSProperties {
  if (maxAbs === 0) return { background: "rgba(255,255,255,0.04)" };
  const intensity = Math.min(Math.abs(profit) / maxAbs, 1);
  if (profit > 0) {
    const alpha = intensity > 0.75 ? 1 : intensity > 0.45 ? 0.65 : intensity > 0.2 ? 0.35 : 0.18;
    return {
      background: `rgba(0,255,135,${alpha})`,
      boxShadow: intensity > 0.45 ? `0 0 6px rgba(0,255,135,${alpha * 0.6})` : "none",
    };
  }
  if (profit < 0) {
    const alpha = intensity > 0.75 ? 0.9 : intensity > 0.45 ? 0.6 : intensity > 0.2 ? 0.35 : 0.18;
    return {
      background: `rgba(255,60,60,${alpha})`,
      boxShadow: intensity > 0.45 ? `0 0 6px rgba(255,60,60,${alpha * 0.5})` : "none",
    };
  }
  return { background: "rgba(255,255,255,0.04)" };
}

interface TooltipState { day: DayData; x: number; y: number }

function DayTooltip({ day, x, y }: TooltipState) {
  const date = new Date(day.date + "T12:00:00");
  const label = date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  return (
    <div
      className="fixed z-50 pointer-events-none rounded-xl shadow-2xl p-3 text-xs min-w-[160px]"
      style={{
        left: Math.min(x + 14, window.innerWidth - 185),
        top: y - 8,
        background: "hsl(222,40%,8%)",
        border: "1px solid rgba(255,255,255,0.1)",
        backdropFilter: "blur(20px)",
      }}
    >
      <div className="font-semibold mb-2" style={{ color: "hsl(210,40%,90%)" }}>{label}</div>
      <div className="space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">P&L</span>
          <span className="font-mono font-bold" style={{ color: day.profit >= 0 ? "hsl(152,100%,50%)" : "hsl(0,84%,60%)" }}>
            {day.profit >= 0 ? "+" : ""}${day.profit.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Bets</span>
          <span className="font-mono">{day.bets}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Record</span>
          <span>
            <span className="font-bold" style={{ color: "hsl(152,100%,50%)" }}>{day.wins}W</span>
            {" / "}
            <span className="font-bold" style={{ color: "hsl(0,84%,60%)" }}>{day.losses}L</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export function PnlCalendar() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const { data: rawPnlData, isLoading } = useGetDailyPnl({
    query: { queryKey: getGetDailyPnlQueryKey() },
  });
  const pnlData = rawPnlData?.filter((d) => d.date.startsWith(String(year)));

  const { weeks, monthLabels, dayMap, maxAbs, yearSummary } = useMemo(() => {
    const items: DayData[] = pnlData ?? [];
    const dayMap: Record<string, DayData> = {};
    items.forEach((d) => { dayMap[d.date] = d; });

    const maxAbs = Math.max(...items.map((d) => Math.abs(d.profit)), 1);

    const yearSummary = {
      profit: items.reduce((s, d) => s + d.profit, 0),
      bets: items.reduce((s, d) => s + d.bets, 0),
      wins: items.reduce((s, d) => s + d.wins, 0),
      losses: items.reduce((s, d) => s + d.losses, 0),
      activeDays: items.length,
    };

    // Build week columns
    const jan1 = new Date(year, 0, 1);
    const startOffset = jan1.getDay();
    const dec31 = new Date(year, 11, 31);
    const totalDays = startOffset + ((dec31.getTime() - jan1.getTime()) / 86400000 + 1);
    const totalWeeks = Math.ceil(totalDays / 7);

    const weeks: (string | null)[][] = [];
    for (let w = 0; w < totalWeeks; w++) {
      const week: (string | null)[] = [];
      for (let d = 0; d < 7; d++) {
        const dayIndex = w * 7 + d - startOffset;
        if (dayIndex < 0 || dayIndex > dec31.getDate() + (dec31.getMonth() > 0 ? new Date(year, dec31.getMonth(), 0).getDate() : 0) - 1) {
          const date = new Date(year, 0, dayIndex + 1);
          if (date.getFullYear() !== year) { week.push(null); continue; }
        }
        const date = new Date(year, 0, dayIndex + 1);
        if (date.getFullYear() !== year) { week.push(null); }
        else { week.push(date.toISOString().slice(0, 10)); }
      }
      weeks.push(week);
    }

    // Month label positions
    const monthLabels: { month: string; col: number }[] = [];
    for (let m = 0; m < 12; m++) {
      const d1 = new Date(year, m, 1);
      const dayOfYear = Math.floor((d1.getTime() - jan1.getTime()) / 86400000);
      const col = Math.floor((dayOfYear + startOffset) / 7);
      monthLabels.push({ month: MONTHS[m], col });
    }

    return { weeks, monthLabels, dayMap, maxAbs, yearSummary };
  }, [pnlData, year]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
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
            style={{ background: "rgba(0,255,135,0.1)" }}>
            <CalendarDays className="h-3.5 w-3.5 text-primary" />
          </div>
          <span className="font-bold text-sm">P&L Calendar</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setYear((y) => y - 1)}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
          </button>
          <span className="text-sm font-mono font-bold w-12 text-center">{year}</span>
          <button
            onClick={() => setYear((y) => y + 1)}
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-all"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="px-6 py-5 space-y-5">
        {/* Summary Tiles */}
        {!isLoading && (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {[
              { label: "Net P&L", value: `${yearSummary.profit >= 0 ? "+" : ""}$${yearSummary.profit.toFixed(0)}`, color: yearSummary.profit >= 0 ? "hsl(152,100%,50%)" : "hsl(0,84%,60%)" },
              { label: "Total Bets", value: `${yearSummary.bets}`, color: "hsl(210,40%,90%)" },
              { label: "Wins", value: `${yearSummary.wins}`, color: "hsl(152,100%,50%)" },
              { label: "Losses", value: `${yearSummary.losses}`, color: "hsl(0,84%,60%)" },
              { label: "Active Days", value: `${yearSummary.activeDays}`, color: "hsl(215,20%,65%)" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl p-3 text-center"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <div className="text-lg font-mono font-bold" style={{ color: s.color }}>{s.value}</div>
                <div className="text-[10px] text-muted-foreground/60 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Calendar */}
        {isLoading ? (
          <div className="h-28 rounded-xl skeleton-shimmer" />
        ) : (
          <div className="overflow-x-auto">
            <div style={{ minWidth: `${weeks.length * 14 + 36}px` }}>
              <div className="flex gap-1">
                {/* Day labels */}
                <div className="flex flex-col shrink-0" style={{ width: "28px" }}>
                  <div className="h-5 mb-1" />
                  {DAYS.map((day, i) => (
                    <div key={day} className="flex items-center text-[10px] text-muted-foreground/50 font-mono"
                      style={{ height: "13px", visibility: i % 2 === 1 ? "visible" : "hidden" }}>
                      {day.slice(0, 3)}
                    </div>
                  ))}
                </div>

                {/* Weeks + month labels */}
                <div className="flex flex-col flex-1">
                  {/* Month labels */}
                  <div className="relative h-5 mb-1">
                    {monthLabels.map(({ month, col }) => (
                      <span key={month} className="absolute text-[10px] text-muted-foreground/60 font-mono font-semibold"
                        style={{ left: `${col * 13}px`, top: 0 }}>
                        {month}
                      </span>
                    ))}
                  </div>
                  {/* Cells */}
                  <div className="flex gap-0.5">
                    {weeks.map((week, wi) => (
                      <div key={wi} className="flex flex-col gap-0.5">
                        {week.map((dateStr, di) => {
                          if (!dateStr) {
                            return <div key={di} style={{ width: "11px", height: "11px" }} className="opacity-0" />;
                          }
                          const dayData = dayMap[dateStr];
                          const isToday = dateStr === new Date().toISOString().slice(0, 10);
                          const cellStyle = dayData ? getCellStyle(dayData.profit, maxAbs) : { background: "rgba(255,255,255,0.04)" };
                          return (
                            <div
                              key={di}
                              style={{
                                width: "11px",
                                height: "11px",
                                borderRadius: "2px",
                                cursor: dayData ? "default" : "default",
                                outline: isToday ? "1px solid rgba(255,255,255,0.4)" : "none",
                                outlineOffset: "1px",
                                transition: "transform 0.1s ease",
                                ...cellStyle,
                              }}
                              onMouseEnter={(e) => {
                                if (dayData) setTooltip({ day: dayData, x: e.clientX, y: e.clientY });
                                (e.target as HTMLElement).style.transform = dayData ? "scale(1.4)" : "scale(1)";
                              }}
                              onMouseLeave={(e) => {
                                setTooltip(null);
                                (e.target as HTMLElement).style.transform = "scale(1)";
                              }}
                              onMouseMove={(e) => {
                                if (dayData) setTooltip((t) => t ? { ...t, x: e.clientX, y: e.clientY } : null);
                              }}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center gap-2 mt-4 justify-end flex-wrap">
                <span className="text-[10px] text-muted-foreground/50">Less</span>
                <div className="flex items-center gap-0.5">
                  <div style={{ width: "11px", height: "11px", borderRadius: "2px", background: "rgba(255,60,60,0.85)" }} />
                  <div style={{ width: "11px", height: "11px", borderRadius: "2px", background: "rgba(255,60,60,0.5)" }} />
                  <div style={{ width: "11px", height: "11px", borderRadius: "2px", background: "rgba(255,60,60,0.2)" }} />
                  <div style={{ width: "11px", height: "11px", borderRadius: "2px", background: "rgba(255,255,255,0.04)", margin: "0 2px" }} />
                  <div style={{ width: "11px", height: "11px", borderRadius: "2px", background: "rgba(0,255,135,0.2)" }} />
                  <div style={{ width: "11px", height: "11px", borderRadius: "2px", background: "rgba(0,255,135,0.5)" }} />
                  <div style={{ width: "11px", height: "11px", borderRadius: "2px", background: "rgba(0,255,135,0.9)", boxShadow: "0 0 4px rgba(0,255,135,0.5)" }} />
                </div>
                <span className="text-[10px] text-muted-foreground/50">More</span>
                <span className="text-[10px] text-muted-foreground/40 mx-1">·</span>
                <span className="text-[10px] font-bold" style={{ color: "rgba(255,60,60,0.8)" }}>Loss</span>
                <span className="text-[10px] text-muted-foreground/40">/</span>
                <span className="text-[10px] font-bold" style={{ color: "hsl(152,100%,50%)" }}>Profit</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {tooltip && <DayTooltip {...tooltip} />}
    </motion.div>
  );
}
