# BetVision AI

An AI-powered sports betting analytics platform with predictions, bet tracking, and performance analytics.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/betvision-ai run dev` — run the frontend (port 20436)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + Recharts + Framer Motion
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI source of truth
- `lib/db/src/schema/` — Drizzle schema (matches.ts, predictions.ts, bets.ts)
- `artifacts/api-server/src/routes/` — Express route handlers (matches, predictions, bets, dashboard)
- `artifacts/betvision-ai/src/pages/` — React pages (dashboard, predictions, bets, analytics)
- `artifacts/betvision-ai/src/components/layout.tsx` — App shell with sidebar navigation

## Architecture decisions

- Contract-first OpenAPI spec drives both server Zod validation and React Query hooks via Orval codegen
- Dashboard summary, monthly performance, and sport breakdown computed server-side from bets/predictions data
- winRate and aiAccuracy returned as percentages (0-100) directly from the API
- DB uses enums for match_status and bet_status for type safety
- Trending predictions filtered server-side to confidence >= 70%

## Product

- **Dashboard** — Command center with profit, win rate, AI accuracy, current streak, and trending predictions
- **Predictions** — Browse all AI predictions filtered by sport, with confidence bars and result badges
- **Prediction Detail** — Full AI reasoning, key factors, and bet tracking form for upcoming matches
- **Bet Tracker** — Log bets manually or from predictions; settle results with one click (won/lost)
- **Analytics** — Monthly profit area chart, win/loss bar chart, per-sport breakdown table

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- winRate and aiAccuracy from `/dashboard/summary` are percentages (0-100), not decimals (0-1)
- Frontend predictions confidence IS a decimal (0-1) — multiply by 100 for display
- Always run codegen after spec changes: `pnpm --filter @workspace/api-spec run codegen`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
