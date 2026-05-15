import { useListMatches, getListMatchesQueryKey } from "@workspace/api-client-react";

const SPORT_EMOJIS: Record<string, string> = {
  Football: "⚽",
  Basketball: "🏀",
  Tennis: "🎾",
  Baseball: "⚾",
  Hockey: "🏒",
};

interface TickerItem {
  id: number;
  sport: string;
  home: string;
  away: string;
  status: string;
  homeScore: number | null;
  awayScore: number | null;
}

function TickerCard({ item }: { item: TickerItem }) {
  const emoji = SPORT_EMOJIS[item.sport] ?? "🏟️";
  const isLive = item.status === "live";
  const isFinished = item.status === "finished";

  return (
    <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-white/6 bg-white/3 mx-2 shrink-0">
      <span className="text-sm">{emoji}</span>
      {isLive && (
        <span className="flex items-center gap-1 text-[10px] font-bold tracking-widest uppercase text-primary live-pulse">
          <span className="h-1.5 w-1.5 rounded-full bg-primary inline-block" />
          LIVE
        </span>
      )}
      <span className="text-xs text-muted-foreground font-medium whitespace-nowrap">
        {item.home}
      </span>
      {(isLive || isFinished) && item.homeScore !== null ? (
        <span className="text-xs font-mono font-bold text-foreground">
          {item.homeScore} — {item.awayScore}
        </span>
      ) : (
        <span className="text-xs font-mono text-muted-foreground/50">vs</span>
      )}
      <span className="text-xs text-muted-foreground font-medium whitespace-nowrap">
        {item.away}
      </span>
      {isFinished && (
        <span className="text-[10px] text-muted-foreground/50 font-medium">FT</span>
      )}
    </div>
  );
}

export function LiveTicker() {
  const { data: matches } = useListMatches(undefined, {
    query: { queryKey: getListMatchesQueryKey() },
  });

  if (!matches || matches.length === 0) return null;

  const items: TickerItem[] = matches.map((m) => ({
    id: m.id,
    sport: m.sport,
    home: m.homeTeam,
    away: m.awayTeam,
    status: m.status,
    homeScore: m.homeScore ?? null,
    awayScore: m.awayScore ?? null,
  }));

  const doubled = [...items, ...items];

  return (
    <div className="h-9 border-b border-white/5 bg-black/20 flex items-center overflow-hidden relative">
      <div className="absolute left-0 top-0 h-full w-16 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 h-full w-16 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />
      <div className="flex ticker-scroll">
        {doubled.map((item, i) => (
          <TickerCard key={`${item.id}-${i}`} item={item} />
        ))}
      </div>
    </div>
  );
}
