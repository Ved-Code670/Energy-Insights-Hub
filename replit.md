# UrjaDrishti – AI Powered Predictive Energy Auditor

AI-powered energy billing predictor for Karnataka HESCOM consumers under the Gruha Jyothi scheme — predicts bills, tracks subsidy eligibility, audits appliances, and detects fraud.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/urjadrishti run dev` — run the React frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `cd artifacts/api-server && pnpm exec tsx src/seed.ts` — seed demo users and predictions
- Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS v4, Framer Motion, Recharts, Wouter, TanStack Query
- API: Express 5 (port 8080), JWT auth (SESSION_SECRET as JWT secret)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod, drizzle-zod
- API codegen: Orval (from OpenAPI spec in `lib/api-spec/openapi.yaml`)
- ML: Custom SimpleRandomForest in `artifacts/api-server/src/lib/ml.ts`
- Build: esbuild (ESM bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/db/src/schema.ts` — Drizzle ORM schema (users, predictions, events tables)
- `lib/api-client-react/src/generated/` — generated React Query hooks and Zod schemas
- `artifacts/api-server/src/` — Express backend (routes/, lib/)
- `artifacts/api-server/src/lib/billing.ts` — HESCOM billing engine (2026 Karnataka rules)
- `artifacts/api-server/src/lib/ml.ts` — Random Forest ML implementation
- `artifacts/api-server/src/seed.ts` — demo data seed script
- `artifacts/urjadrishti/src/` — React frontend
- `artifacts/urjadrishti/src/index.css` — dark futuristic theme (Tailwind v4, do not add `dark` as @apply)

## Architecture decisions

- JWT auth stored in localStorage; monkey-patched `window.fetch` in `main.tsx` injects `Authorization: Bearer <token>` on all `/api/` requests automatically.
- ML model (`SimpleRandomForest`) is built from scratch using `ml-random-forest` npm package; loads and trains from the CSV dataset on first request, then caches in module scope.
- HESCOM billing engine implements exact 2026 Karnataka tariff: energy charges by slab, fixed charges, 9% tax, FPPCA, and Gruha Jyothi subsidy (up to 200 units/month).
- Subsidy cliff: if `unitsConsumed > entitlement` (entitlement = `averageConsumption * 2.2`), subsidy is lost and full bill applies.
- Two roles: `user` (prediction, subsidy, appliances, events, analytics) and `admin` (all users, platform analytics, fraud, ML insights).

## Product

- **Prediction Dashboard**: Enter prev/present meter readings → instant bill prediction with risk level, subsidy cliff visualization, ML forecast.
- **Subsidy Tracker**: History of subsidy eligibility, savings trend charts, risk distribution.
- **Appliance Auditor**: Add home appliances → see monthly energy breakdown and subsidy impact.
- **Event Planner**: Simulate festivals/parties → project energy impact before it happens.
- **Analytics**: Personal consumption trends, monthly bill chart, risk distribution pie.
- **Admin Console**: User management, fraud detection, ML model metrics, high-risk consumer alerts.

## Demo Credentials

- User: `priya.sharma@gmail.com` / `user2026`
- Admin: `admin@urjadrishti.gov.in` / `admin2026`

## Gotchas

- Do NOT use `dark` as a utility class in `@apply` — in Tailwind v4, `dark` is a variant, not a class.
- API server runs on port 8080; the proxy routes `/api` to it.
- Seed script requires tsx: `pnpm add -D tsx` in api-server if not present.
- After schema changes, run `pnpm --filter @workspace/db run push`, then rebuild api-server.
- Always run codegen after editing `lib/api-spec/openapi.yaml`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
