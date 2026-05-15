import { Router, type IRouter } from "express";
import { db, predictionsTable, matchesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GetMarketOddsParams } from "@workspace/api-zod";

const router: IRouter = Router();

const BOOKMAKERS = [
  { name: "Pinnacle", isSharp: true },
  { name: "Bet365", isSharp: false },
  { name: "DraftKings", isSharp: false },
  { name: "FanDuel", isSharp: false },
  { name: "BetMGM", isSharp: false },
  { name: "Betfair", isSharp: true },
  { name: "William Hill", isSharp: false },
];

// Deterministic pseudo-random based on seed so data is stable per prediction
function seededRandom(seed: number, index: number): number {
  const x = Math.sin(seed * 9301 + index * 49297 + 233280) * 16807;
  return x - Math.floor(x);
}

function toDecimalOdds(probability: number): number {
  return Math.round((1 / probability) * 100) / 100;
}

function toImpliedProb(odds: number): number {
  return Math.round((1 / odds) * 10000) / 10000;
}

function valueRating(edge: number): "strong" | "moderate" | "weak" | "negative" {
  if (edge >= 0.06) return "strong";
  if (edge >= 0.03) return "moderate";
  if (edge >= 0) return "weak";
  return "negative";
}

router.get("/predictions/:id/market-odds", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetMarketOddsParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select()
    .from(predictionsTable)
    .innerJoin(matchesTable, eq(predictionsTable.matchId, matchesTable.id))
    .where(eq(predictionsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Prediction not found" });
    return;
  }

  const pred = row.predictions;
  const seed = pred.id;

  // Opening odds: AI confidence with slight bookmaker margin baked in
  const margin = 0.04 + seededRandom(seed, 99) * 0.04; // 4-8% vig
  const openingProb = pred.confidence - 0.03 - seededRandom(seed, 100) * 0.04;
  const openingOdds = toDecimalOdds(Math.max(openingProb, 0.1) / (1 + margin));

  const bookmakers = BOOKMAKERS.map((book, i) => {
    // Sharp books cluster tighter around true probability; soft books have wider variance
    const variance = book.isSharp ? 0.015 : 0.045;
    const probShift = (seededRandom(seed, i) - 0.5) * 2 * variance;
    const bookProb = Math.min(Math.max(pred.confidence + probShift - 0.02, 0.05), 0.97);
    const bookMargin = book.isSharp ? 0.02 : 0.05 + seededRandom(seed, i + 20) * 0.03;
    const odds = toDecimalOdds(bookProb / (1 + bookMargin));

    // Simulated line movement
    const moveSeed = seededRandom(seed, i + 50);
    const movement = moveSeed > 0.6 ? "up" : moveSeed < 0.25 ? "down" : "none";

    return {
      name: book.name,
      odds: Math.round(odds * 100) / 100,
      impliedProbability: toImpliedProb(odds),
      isSharp: book.isSharp,
      movement: movement as "up" | "down" | "none",
    };
  });

  // Sort by odds descending (best value first)
  bookmakers.sort((a, b) => b.odds - a.odds);

  const best = bookmakers[0];
  const bestImplied = best.impliedProbability;
  const edge = Math.round((pred.confidence - bestImplied) * 10000) / 10000;

  const now = new Date();

  res.json({
    predictionId: pred.id,
    outcome: pred.outcome,
    aiProbability: pred.confidence,
    bestOdds: best.odds,
    bestBook: best.name,
    valueEdge: edge,
    valueRating: valueRating(edge),
    openingOdds,
    lastUpdated: now.toISOString(),
    bookmakers,
  });
});

export default router;
