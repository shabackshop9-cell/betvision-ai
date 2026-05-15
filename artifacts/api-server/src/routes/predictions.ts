import { Router, type IRouter } from "express";
import { db, predictionsTable, matchesTable } from "@workspace/db";
import { eq, desc, gte } from "drizzle-orm";
import { ListPredictionsQueryParams, GetPredictionParams } from "@workspace/api-zod";

const router: IRouter = Router();

function formatPrediction(p: typeof predictionsTable.$inferSelect, match: typeof matchesTable.$inferSelect) {
  return {
    ...p,
    createdAt: p.createdAt.toISOString(),
    match: { ...match, startTime: match.startTime.toISOString() },
  };
}

router.get("/predictions/trending", async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(predictionsTable)
    .innerJoin(matchesTable, eq(predictionsTable.matchId, matchesTable.id))
    .orderBy(desc(predictionsTable.confidence))
    .limit(10);

  const trending = rows
    .filter((r) => r.predictions.confidence >= 0.7)
    .map((r) => formatPrediction(r.predictions, r.matches));

  res.json(trending);
});

router.get("/predictions", async (req, res): Promise<void> => {
  const query = ListPredictionsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const rows = await db
    .select()
    .from(predictionsTable)
    .innerJoin(matchesTable, eq(predictionsTable.matchId, matchesTable.id))
    .orderBy(desc(predictionsTable.confidence));

  let results = rows.map((r) => formatPrediction(r.predictions, r.matches));

  if (query.data.sport) {
    results = results.filter((r) => r.match.sport.toLowerCase() === query.data.sport!.toLowerCase());
  }
  if (query.data.confidence_min !== undefined) {
    results = results.filter((r) => r.confidence >= query.data.confidence_min!);
  }

  res.json(results);
});

router.get("/predictions/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetPredictionParams.safeParse({ id: parseInt(raw, 10) });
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

  res.json(formatPrediction(row.predictions, row.matches));
});

export default router;
