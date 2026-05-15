import { pgTable, serial, text, integer, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { matchesTable } from "./matches";
import { predictionsTable } from "./predictions";

export const betStatusEnum = pgEnum("bet_status", ["pending", "won", "lost", "void"]);

export const betsTable = pgTable("bets", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull().references(() => matchesTable.id),
  predictionId: integer("prediction_id").references(() => predictionsTable.id),
  amount: real("amount").notNull(),
  odds: real("odds").notNull(),
  outcome: text("outcome").notNull(),
  status: betStatusEnum("status").notNull().default("pending"),
  profit: real("profit"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBetSchema = createInsertSchema(betsTable).omit({ id: true, createdAt: true });
export type InsertBet = z.infer<typeof insertBetSchema>;
export type Bet = typeof betsTable.$inferSelect;
