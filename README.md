# Nicely Cooked

A cookbook & meal planner — type in recipes, plan a week, walk out with a correct shopping list. Built as a series of independently shippable vertical slices (see [`PLANNING.md`](./PLANNING.md) for the full spec and version roadmap).

## Stack

| Layer        | Choice                                              |
| ------------ | --------------------------------------------------- |
| Language     | TypeScript (strict)                                 |
| Frontend     | React 19 + Vite, TanStack Router/Query, Tailwind v4 |
| Backend      | Hono on Bun                                          |
| Schema       | Zod (single source of truth)                        |
| Database     | PostgreSQL + Drizzle ORM                             |
| Testing      | Vitest + React Testing Library                      |
| Lint/format  | Biome                                               |

## Repository layout

A single Bun-workspace monorepo. Shared Zod schemas force this — both sides import the same package, so types can't drift.

```
apps/
  web/    # React 19 + Vite SPA
  api/    # Hono on Bun
packages/
  core/   # Zod schemas + framework-free domain model + pure functions (the testable heart)
```

- **AI behind an interface** and a **framework-free domain** are the load-bearing architectural decisions. Domain logic (scaling, conversion, aggregation) lives in `packages/core` as pure, trivially testable functions — decoupled from React and Hono.
- Monorepo ≠ coupled deployment: the web app and API deploy independently (Vercel/Netlify + Railway).

## Prerequisites

- [Bun](https://bun.sh) `>= 1.3`
- PostgreSQL (only needed once persistence is wired up; not required to run the scaffold)

## Getting started

```bash
bun install      # install all workspace dependencies
bun run dev      # start web (Vite) + api (Hono, hot reload) together
```

- Web: http://localhost:5173 (proxies `/api/*` to the API)
- API: http://localhost:3001 — health check at `/health`

Copy `apps/api/.env.example` to `apps/api/.env` and fill in values when you need the database.

### Local PostgreSQL setup

1. Install PostgreSQL (macOS: `brew install postgresql@16 && brew services start postgresql@16`).
2. Create the database:
   ```bash
   createdb nicely_cooked
   ```
3. Copy the env file and set your connection string:
   ```bash
   cp apps/api/.env.example apps/api/.env
   # Edit DATABASE_URL if your Postgres user/port differs from the default
   ```
4. Generate and apply the initial migration:
   ```bash
   cd apps/api
   bun run db:generate   # creates drizzle/ migration files
   bun run db:migrate    # applies them to the database
   ```

The API falls back to an in-memory repository when `DATABASE_URL` is not set, so you can run and test everything without Postgres.

## Scripts (run from the repo root)

| Command             | Description                                          |
| ------------------- | ---------------------------------------------------- |
| `bun run dev`       | Run web + api dev servers                            |
| `bun run build`     | Build all packages                                   |
| `bun run test`      | Run the test suite (Vitest) across workspaces        |
| `bun run typecheck` | Type-check every workspace                           |
| `bun run check`     | Biome lint + format check                            |
| `bun run format`    | Apply Biome formatting                               |

### Database (from `apps/api`)

| Command               | Description                          |
| --------------------- | ------------------------------------ |
| `bun run db:generate` | Generate Drizzle migrations          |
| `bun run db:migrate`  | Apply migrations                     |
| `bun run db:studio`   | Open Drizzle Studio                  |

## Roadmap

Each version is independently deployable and usable on its own (full detail in `PLANNING.md`):

- **v1** — Cookbook: recipe CRUD, search, serving scaling, unit conversion, offline reads
- **v2** — Meal planner + shopping list (the glue): weekly plan, pantry, aggregated list
- **v3** — AI recipe import (web / video caption / image), behind a provider-agnostic adapter
- **v4** — AI calorie estimation, sourced from a nutrition DB (not the model)
- **v5** — Collaboration & polish: auth, shared plans, sync

## Conventions

- TypeScript `strict`; no `any` without an inline justification.
- Zod schemas are the source of truth — types are derived, never hand-written in parallel.
- Functional components, named exports, feature-folder structure.
- Conventional Commits.
- Biome for lint + format, enforced in CI.
