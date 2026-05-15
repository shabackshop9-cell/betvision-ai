import { useState, useMemo } from "react";
import { useGetDailyPnl, getGetDailyPnlQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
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

function getCellColor(profit: number, maxAbs: number): string {
  if (maxAbs === 0) return "bg-muted/40";
  const intensity = Math.min(Math.abs(profit) / maxAbs, 1);
  if (profit > 0) {
    if (intensity > 0.75) return "bg-primary";
    if (intensity > 0.45) return "bg-primary/70";
    if (intensity > 0.2) return "bg-primary/40";
    return "bg-primary/20";
  }
  if (profit < 0) {
    if (intensity > 0.75) return "bg-destructive";
    if (intensity > 0.45) return "bg-destructive/70";
    if (intensity > 0.2) return "bg-destructive/40";
    return "bg-destructive/20";
  }
  return "bg-muted/40";
}

interface TooltipProps {
  day: DayData;
  x: number;
  y: number;
}

function Tooltip({ day, x, y }: TooltipProps) {
  const date = new Date(day.date + "T12:00:00");
  const label = date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  return (
    <div
      className="fixed z-50 pointer-events-none bg-card border border-border rounded-lg shadow-xl p-3 text-xs min-w-[160px]"
      style={{ left: Math.min(x + 12, window.innerWidth - 180), top: y - 10 }}
    >
      <div className="font-medium text-foreground mb-2">{label}</div>
      <div className="space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Net P&L</span>
          <span className={`font-mono font-semibold ${day.profit > 0 ? "text-primary" : day.profit < 0 ? "text-destructive" : "text-muted-foreground"}`}>
            {day.profit > 0 ? "+" : ""}{day.profit.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Bets</span>
          <span className="font-mono">{day.bets}</span>
        </div>
        {day.bets > 0 && (
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Record</span>
            <span className="font-mono">
              <span className="text-primary">{day.wins}W</span>
              {" / "}
              <span className="text-destructive">{day.losses}L</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function PnlCalendar() {
  const { data: pnlData, isLoading } = useGetDailyPnl({
    query: { queryKey: getGetDailyPnlQueryKey() },
  });

  const [year, setYear] = useState(() => new Date().getFullYear());
  const [tooltip, setTooltip] = useState<{ day: DayData; x: number; y: number } | null>(null);

  const { dayMap, weeks, monthLabels, maxAbs, yearTotals } = useMemo(() => {
    const dayMap: Record<string, DayData> = {};
    for (const d of pnlData ?? []) dayMap[d.date] = d;

    // Build the full grid for the selected year
    const jan1 = new Date(year, 0, 1);
    const dec31 = new Date(year, 11, 31);

    // Start on the Sunday on or before Jan 1
    const start = new Date(jan1);
    start.setDate(start.getDate() - start.getDay());

    // End on the Saturday on or after Dec 31
    const end = new Date(dec31);
    end.setDate(end.getDate() + (6 - end.getDay()));

    const weeks: (string | null)[][] = [];
    const monthLabels: { month: string; col: number }[] = [];
    let col = 0;
    let lastMonth = -1;

    const cursor = new Date(start);
    while (cursor <= end) {
      const week: (string | null)[] = [];
      for (let d = 0; d < 7; d++) {
        const dateStr = cursor.toISOString().slice(0, 10);
        // Only include days in the target year
        week.push(cursor.getFullYear() === year ? dateStr : null);

        if (cursor.getDay() === 0 && cursor.getFullYear() === year) {
          const m = cursor.getMonth();
          if (m !== lastMonth) {
            monthLabels.push({ month: MONTHS[m], col });
            lastMonth = m;
          }
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      weeks.push(week);
      if (week.some((d) => d !== null)) col++;
    }

    const yearDays = Object.entries(dayMap).filter(([d]) => d.startsWith(String(year)));
    const profits = yearDays.map(([, v]) => v.profit);
    const maxAbs = Math.max(...profits.map(Math.abs), 1);

    const totalProfit = profits.reduce((s, p) => s + p, 0);
    const totalBets = yearDays.reduce((s, [, v]) => s + v.bets, 0);
    const totalWins = yearDays.reduce((s, [, v]) => s + v.wins, 0);
    const totalLosses = yearDays.reduce((s, [, v]) => s + v.losses, 0);
    const activeDays = yearDays.length;

    return { dayMap, weeks, monthLabels, maxAbs, yearTotals: { totalProfit, totalBets, totalWins, totalLosses, activeDays } };
  }, [pnlData, year]);

  const currentYear = new Date().getFullYear();

  if (isLoading) {
    return (
      <Card className="bg-card border-border">
        <CardHeader className="border-b border-border/50 pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            P&L Calendar
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <Skeleton className="h-40 w-full rounded" />
        </CardContent>
      </Card>
    );
  }

  // Build column-major weeks (each week is a column of 7 days Sun→Sat)
  const gridCols = weeks.length;

  return (
    <Card className="bg-card border-border">
      <CardHeader className="border-b border-border/50 pb-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            P&L Calendar
          </CardTitle>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setYear((y) => y - 1)}
              className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-mono text-sm font-medium w-12 text-center">{year}</span>
            <button
              onClick={() => setYear((y) => y + 1)}
              disabled={year >= currentYear}
              className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-5">
        {/* Year summary */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className={`text-lg font-mono font-bold ${yearTotals.totalProfit > 0 ? "text-primary" : yearTotals.totalProfit < 0 ? "text-destructive" : "text-foreground"}`}>
              {yearTotals.totalProfit >= 0 ? "+" : ""}{yearTotals.totalProfit.toFixed(0)}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">Net P&L</div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className="text-lg font-mono font-bold">{yearTotals.totalBets}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Total Bets</div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className="text-lg font-mono font-bold text-primary">{yearTotals.totalWins}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Wins</div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className="text-lg font-mono font-bold text-destructive">{yearTotals.totalLosses}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Losses</div>
          </div>
          <div className="bg-muted/30 rounded-lg p-3 text-center">
            <div className="text-lg font-mono font-bold">{yearTotals.activeDays}</div>
            <div className="text-xs text-muted-foreground mt-0.5">Active Days</div>
          </div>
        </div>

        {/* Calendar grid */}
        <div className="overflow-x-auto">
          <div style={{ minWidth: `${weeks.length * 14 + 36}px` }}>
            {/* Day labels + grid side by side */}
            <div className="flex gap-1">
              {/* Day-of-week labels column */}
              <div className="flex flex-col shrink-0" style={{ width: "28px" }}>
                {/* Spacer for month row */}
                <div className="h-4 mb-1" />
                {DAYS.map((day, i) => (
                  <div
                    key={day}
                    className="text-xs text-muted-foreground font-mono flex items-center"
                    style={{ height: "14px", visibility: i % 2 === 1 ? "visible" : "hidden" }}
                  >
                    {day.slice(0, 3)}
                  </div>
                ))}
              </div>

              {/* Weeks + month labels */}
              <div className="flex flex-col flex-1">
                {/* Month labels row */}
                <div className="relative h-4 mb-1">
                  {monthLabels.map(({ month, col }) => (
                    <span
                      key={month}
                      className="absolute text-xs text-muted-foreground font-mono"
                      style={{ left: `${col * 14}px`, top: 0 }}
                    >
                      {month}
                    </span>
                  ))}
                </div>

                {/* Week columns */}
                <div className="flex gap-0.5">
                  {weeks.map((week, wi) => (
                    <div key={wi} className="flex flex-col gap-0.5">
                      {week.map((dateStr, di) => {
                        if (!dateStr) {
                          return <div key={di} style={{ width: "12px", height: "12px" }} className="rounded-sm opacity-0" />;
                        }
                        const data = dayMap[dateStr];
                        const color = data ? getCellColor(data.profit, maxAbs) : "bg-muted/20";
                        const isToday = dateStr === new Date().toISOString().slice(0, 10);

                        return (
                          <div
                            key={di}
                            style={{ width: "12px", height: "12px" }}
                            className={`rounded-sm transition-colors cursor-default ${color} ${isToday ? "ring-1 ring-foreground/50" : ""}`}
                            onMouseEnter={(e) => {
                              if (data) setTooltip({ day: data, x: e.clientX, y: e.clientY });
                            }}
                            onMouseLeave={() => setTooltip(null)}
                            onMouseMove={(e) => {
                              if (data) setTooltip((t) => t ? { ...t, x: e.clientX, y: e.clientY } : null);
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
              <span className="text-xs text-muted-foreground">Less</span>
              <div className="flex items-center gap-0.5">
                <div className="w-3 h-3 rounded-sm bg-destructive" />
                <div className="w-3 h-3 rounded-sm bg-destructive/60" />
                <div className="w-3 h-3 rounded-sm bg-destructive/30" />
                <div className="w-3 h-3 rounded-sm bg-muted/25 mx-0.5" />
                <div className="w-3 h-3 rounded-sm bg-primary/25" />
                <div className="w-3 h-3 rounded-sm bg-primary/55" />
                <div className="w-3 h-3 rounded-sm bg-primary/80" />
                <div className="w-3 h-3 rounded-sm bg-primary" />
              </div>
              <span className="text-xs text-muted-foreground">More</span>
              <span className="text-xs text-muted-foreground mx-1">·</span>
              <span className="text-xs text-destructive">Loss</span>
              <span className="text-xs text-muted-foreground">/</span>
              <span className="text-xs text-primary">Profit</span>
            </div>
          </div>
        </div>

        {tooltip && <Tooltip day={tooltip.day} x={tooltip.x} y={tooltip.y} />}
      </CardContent>
    </Card>
  );
}
