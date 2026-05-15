import { Router, type IRouter } from "express";
import { db, betsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/daily-pnl", async (_req, res): Promise<void> => {
  const allBets = await db.select().from(betsTable);

  const byDay: Record<string, { profit: number; bets: number; wins: number; losses: number }> = {};

  for (const bet of allBets) {
    const day = bet.createdAt.toISOString().slice(0, 10); // YYYY-MM-DD
    if (!byDay[day]) byDay[day] = { profit: 0, bets: 0, wins: 0, losses: 0 };
    byDay[day].bets++;
    if (bet.status === "won") byDay[day].wins++;
    if (bet.status === "lost") byDay[day].losses++;
    if (bet.profit !== null) byDay[day].profit += bet.profit;
  }

  const result = Object.entries(byDay)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, data]) => ({
      date,
      profit: Math.round(data.profit * 100) / 100,
      bets: data.bets,
      wins: data.wins,
      losses: data.losses,
    }));

  res.json(result);
});

export default router;
