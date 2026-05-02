# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Medical appointment control web application ("Agenda Médica") — multi-user platform where each doctor has their own login and separate calendar/attendance data, plus an admin panel to manage users.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod, `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + Recharts
- **Auth**: express-session + connect-pg-simple + bcryptjs

## Application: Agenda Médica

A multi-user medical appointment control system.

### Features
- Session-based authentication (login / register / logout)
- Each doctor sees only their own attendance data
- Admin panel: list users, reset user data, delete users
- Monthly calendar grid (Mon–Sat), navigable by month
- Each day has Manhã (morning) and Tarde (afternoon) periods
- Exception: Tuesday and Saturday have morning only
- Per-period counters for Pacientes and Exames
- Auto-save on every change (PUT /api/attendances/:date/:period)
- Monthly summary page with statistics and bar charts
- CSV export of attendance records

### Pages
- `/login` — Login page (public)
- `/register` — Registration page (public)
- `/` — Monthly calendar (protected)
- `/summary` — Monthly summary with stats and export (protected)
- `/admin` — Admin panel (admin role only)

## DB Schema

- `users` table: id, email, name, password_hash, role (doctor|admin), created_at
- `attendances` table: id, user_id (FK → users), date (YYYY-MM-DD), period (morning|afternoon), patients, exams, created_at, updated_at
- `sessions` table: managed by connect-pg-simple (created manually via psql)

## API Routes

### Auth
- `POST /api/auth/register` — register new user
- `POST /api/auth/login` — login
- `POST /api/auth/logout` — logout
- `GET /api/auth/me` — get current session user

### Attendances (require auth, scoped to logged-in user)
- `GET /api/attendances?month=&year=` — list records
- `PUT /api/attendances/:date/:period` — upsert record
- `GET /api/attendances/export?month=&year=` — CSV export
- `GET /api/summary?month=&year=` — monthly statistics

### Admin (require admin role)
- `GET /api/admin/users` — list all users with attendance count
- `DELETE /api/admin/users/:id` — delete user
- `DELETE /api/admin/users/:id/data` — reset user's attendance data

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- After codegen: manually set `lib/api-zod/src/index.ts` to only `export * from "./generated/api";`

## Important Notes

- Sessions table must exist in PostgreSQL (created manually — connect-pg-simple `createTableIfMissing` handles it on startup after first run, but if it doesn't exist run the SQL in the DB schema section)
- Session cookie name: `sid`, HttpOnly, SameSite=Lax, 7-day expiry
- First user must be promoted to admin manually via: `UPDATE users SET role = 'admin' WHERE email = '...';`
- After codegen, manually overwrite `lib/api-zod/src/index.ts` to: `export * from "./generated/api";` (orval regenerates it with both lines, causing TS2308 duplicate export error)
- The `lib/api-zod/src/index.ts` should only export from `./generated/api`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
