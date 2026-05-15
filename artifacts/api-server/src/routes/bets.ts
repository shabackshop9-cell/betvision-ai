import { Router, type IRouter } from "express";
import { db, betsTable, matchesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateBetBody, GetBetParams, UpdateBetParams, UpdateBetBody, DeleteBetParams } from "@workspace/api-zod";

const router: IRouter = Router();

function formatBet(b: typeof betsTable.$inferSelect, match: typeof matchesTable.$inferSelect) {
  return {
    ...b,
    createdAt: b.createdAt.toISOString(),
    match: { ...match, startTime: match.startTime.toISOString() },
  };
}

router.get("/bets", async (req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(betsTable)
    .innerJoin(matchesTable, eq(betsTable.matchId, matchesTable.id))
    .orderBy(desc(betsTable.createdAt));

  res.json(rows.map((r) => formatBet(r.bets, r.matches)));
});

router.post("/bets", async (req, res): Promise<void> => {
  const parsed = CreateBetBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, parsed.data.matchId));
  if (!match) {
    res.status(400).json({ error: "Match not found" });
    return;
  }

  const [bet] = await db.insert(betsTable).values(parsed.data).returning();

  res.status(201).json(formatBet(bet, match));
});

router.get("/bets/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetBetParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select()
    .from(betsTable)
    .innerJoin(matchesTable, eq(betsTable.matchId, matchesTable.id))
    .where(eq(betsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Bet not found" });
    return;
  }

  res.json(formatBet(row.bets, row.matches));
});

router.patch("/bets/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateBetParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateBetBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [updated] = await db
    .update(betsTable)
    .set(body.data)
    .where(eq(betsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Bet not found" });
    return;
  }

  const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, updated.matchId));

  res.json(formatBet(updated, match!));
});

router.delete("/bets/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteBetParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db.delete(betsTable).where(eq(betsTable.id, params.data.id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "Bet not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
