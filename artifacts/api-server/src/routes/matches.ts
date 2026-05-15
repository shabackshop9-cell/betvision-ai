import { Router, type IRouter } from "express";
import { db, matchesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { ListMatchesQueryParams, GetMatchParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/matches", async (req, res): Promise<void> => {
  const query = ListMatchesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let matches = await db.select().from(matchesTable).orderBy(desc(matchesTable.startTime));

  if (query.data.sport) {
    matches = matches.filter((m) => m.sport.toLowerCase() === query.data.sport!.toLowerCase());
  }
  if (query.data.status) {
    matches = matches.filter((m) => m.status === query.data.status);
  }

  res.json(matches.map((m) => ({
    ...m,
    startTime: m.startTime.toISOString(),
  })));
});

router.get("/matches/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetMatchParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [match] = await db.select().from(matchesTable).where(eq(matchesTable.id, params.data.id));
  if (!match) {
    res.status(404).json({ error: "Match not found" });
    return;
  }

  res.json({ ...match, startTime: match.startTime.toISOString() });
});

export default router;
