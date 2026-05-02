# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Medical appointment control web application ("Agenda Médica") with weekly calendar layout.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + Recharts

## Application: Agenda Médica

A medical appointment control system with a weekly calendar layout.

### Features
- Weekly calendar grid (Mon–Sun), navigable by week
- Each day has Manhã (morning) and Tarde (afternoon) periods
- Exception: Tuesday and Saturday have morning only
- Per-period counters for Pacientes and Exames (increment buttons + manual input)
- Auto-save on every change (PUT /api/attendances/:date/:period)
- Monthly summary page with statistics and bar charts
- CSV export of attendance records
- Copy week summary to clipboard
- Current day highlighted

### Pages
- `/` — Weekly calendar (main screen)
- `/summary` — Monthly summary with stats and export

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## DB Schema

- `attendances` table: id, date (YYYY-MM-DD), period (morning|afternoon), patients (int), exams (int), created_at, updated_at

## API Routes

- `GET /api/attendances?month=&year=` — list records
- `PUT /api/attendances/:date/:period` — upsert record
- `GET /api/attendances/export?month=&year=` — CSV export
- `GET /api/summary?month=&year=` — monthly statistics

## Important Notes

- After codegen, manually remove `export * from "./generated/types"` from `lib/api-zod/src/index.ts` to avoid duplicate export errors (orval regenerates it with both lines)
- The `lib/api-zod/src/index.ts` should only export from `./generated/api`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
