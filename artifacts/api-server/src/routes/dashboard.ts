import { Router, type IRouter } from "express";
import { db, betsTable, predictionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const allBets = await db.select().from(betsTable);
  const allPredictions = await db.select().from(predictionsTable);

  const totalBets = allBets.length;
  const wonBets = allBets.filter((b) => b.status === "won").length;
  const lostBets = allBets.filter((b) => b.status === "lost").length;
  const pendingBets = allBets.filter((b) => b.status === "pending").length;

  const totalWagered = allBets.reduce((sum, b) => sum + b.amount, 0);
  const totalProfit = allBets
    .filter((b) => b.profit !== null)
    .reduce((sum, b) => sum + (b.profit ?? 0), 0);

  const settledBets = wonBets + lostBets;
  const winRate = settledBets > 0 ? (wonBets / settledBets) * 100 : 0;
  const roi = totalWagered > 0 ? (totalProfit / totalWagered) * 100 : 0;

  // Calculate current streak
  const settledSorted = allBets
    .filter((b) => b.status === "won" || b.status === "lost")
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  let currentStreak = 0;
  if (settledSorted.length > 0) {
    const streakStatus = settledSorted[0].status;
    for (const bet of settledSorted) {
      if (bet.status === streakStatus) currentStreak++;
      else break;
    }
    if (streakStatus === "lost") currentStreak = -currentStreak;
  }

  // Best winning streak
  let bestStreak = 0;
  let tempStreak = 0;
  for (const bet of [...settledSorted].reverse()) {
    if (bet.status === "won") {
      tempStreak++;
      bestStreak = Math.max(bestStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }

  // AI accuracy (predictions that have a result matching the actual outcome)
  const resolvedPredictions = allPredictions.filter((p) => p.result !== null);
  const correctPredictions = resolvedPredictions.filter((p) => p.result === "correct").length;
  const aiAccuracy = resolvedPredictions.length > 0
    ? (correctPredictions / resolvedPredictions.length) * 100
    : 0;

  res.json({
    totalBets,
    wonBets,
    lostBets,
    pendingBets,
    totalWagered: Math.round(totalWagered * 100) / 100,
    totalProfit: Math.round(totalProfit * 100) / 100,
    roi: Math.round(roi * 100) / 100,
    winRate: Math.round(winRate * 100) / 100,
    currentStreak,
    bestStreak,
    aiAccuracy: Math.round(aiAccuracy * 100) / 100,
  });
});

router.get("/dashboard/performance", async (req, res): Promise<void> => {
  const allBets = await db.select().from(betsTable);

  const byMonth: Record<string, { bets: number; wins: number; losses: number; profit: number; wagered: number }> = {};

  for (const bet of allBets) {
    const month = bet.createdAt.toISOString().slice(0, 7); // YYYY-MM
    if (!byMonth[month]) byMonth[month] = { bets: 0, wins: 0, losses: 0, profit: 0, wagered: 0 };
    byMonth[month].bets++;
    byMonth[month].wagered += bet.amount;
    if (bet.status === "won") byMonth[month].wins++;
    if (bet.status === "lost") byMonth[month].losses++;
    if (bet.profit !== null) byMonth[month].profit += bet.profit;
  }

  const result = Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      bets: data.bets,
      wins: data.wins,
      losses: data.losses,
      profit: Math.round(data.profit * 100) / 100,
      roi: data.wagered > 0 ? Math.round((data.profit / data.wagered) * 10000) / 100 : 0,
    }));

  res.json(result);
});

router.get("/dashboard/sport-breakdown", async (req, res): Promise<void> => {
  const { matchesTable } = await import("@workspace/db");
  const rows = await db
    .select({ bet: betsTable, match: matchesTable })
    .from(betsTable)
    .innerJoin(matchesTable, eq(betsTable.matchId, matchesTable.id));

  const predRows = await db
    .select({ pred: predictionsTable, match: matchesTable })
    .from(predictionsTable)
    .innerJoin(matchesTable, eq(predictionsTable.matchId, matchesTable.id));

  const bySport: Record<string, { bets: number; wins: number; losses: number; profit: number; wagered: number }> = {};
  for (const { bet, match } of rows) {
    const s = match.sport;
    if (!bySport[s]) bySport[s] = { bets: 0, wins: 0, losses: 0, profit: 0, wagered: 0 };
    bySport[s].bets++;
    bySport[s].wagered += bet.amount;
    if (bet.status === "won") bySport[s].wins++;
    if (bet.status === "lost") bySport[s].losses++;
    if (bet.profit !== null) bySport[s].profit += bet.profit;
  }

  const predsBySport: Record<string, { total: number; correct: number }> = {};
  for (const { pred, match } of predRows) {
    const s = match.sport;
    if (!predsBySport[s]) predsBySport[s] = { total: 0, correct: 0 };
    if (pred.result !== null) {
      predsBySport[s].total++;
      if (pred.result === "correct") predsBySport[s].correct++;
    }
  }

  const result = Object.entries(bySport).map(([sport, data]) => {
    const settled = data.wins + data.losses;
    const winRate = settled > 0 ? Math.round((data.wins / settled) * 10000) / 100 : 0;
    const pd = predsBySport[sport];
    const aiAccuracy = pd && pd.total > 0 ? Math.round((pd.correct / pd.total) * 10000) / 100 : 0;
    return {
      sport,
      bets: data.bets,
      winRate,
      profit: Math.round(data.profit * 100) / 100,
      aiAccuracy,
    };
  });

  res.json(result);
});

export default router;
