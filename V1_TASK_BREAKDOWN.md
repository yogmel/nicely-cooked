# V1 — Cookbook · Task Breakdown

> **Goal:** a personal recipe book you'd actually use. Type in recipes, find them, scale them, cook from them.
>
> **Done when:** you can CRUD a recipe, search it, scale it to a different serving count, and read it offline — green CI.

This breaks v1 into ordered, shippable chunks. Each phase builds on the last. Tasks are scoped to leave the [§1 architecture](./PLANNING.md) intact: framework-free domain in `packages/core`, repository pattern in `apps/api`, Zod schemas as the single source of truth, Result types at boundaries.

Legend: `[ ]` todo · scaffold items already done are marked `[x]`.

---

## Phase 0 — Foundation already scaffolded

- [x] Bun-workspace monorepo (`apps/web`, `apps/api`, `packages/core`)
- [x] TypeScript strict, Biome, Vitest, Tailwind v4, TanStack Query provider
- [x] Drizzle config + placeholder schema (no live DB required yet)
- [x] Starter `RecipeSchema`, `Result` type, `scaleIngredient` pure fn + tests

---

## Phase 1 — Domain model & pure functions (`packages/core`)

The testable heart. No React, no Hono, no ORM. Pure functions get exhaustive unit tests.

### 1.1 Unit system & schemas
- [x] Define canonical unit taxonomy: `volume` (ml base), `weight` (g base), `count` (each). Zod enum `UnitSchema` + dimension lookup table.
- [x] Expand `IngredientSchema`: `{ quantity, unit, name, note? }`; validate unit against taxonomy.
- [x] Expand `RecipeSchema` to the full structured model: `difficulty` (enum), `tags`, `cuisine`, `prepMinutes`, `cookMinutes`, `servings`, `steps` (with optional per-step photo ref), `notes`, `favorite`, `rating` (0–5), `photoIds`, timestamps.
- [x] Add `RecipeInputSchema` (create/update payload, no server-set fields) derived from `RecipeSchema`.

### 1.2 Pure functions (each with a Vitest suite)
- [x] `scaleRecipe(recipe, targetServings)` — recalculate all ingredient amounts (extend existing `scaleIngredient`).
- [x] `convertUnit(quantity, from, to)` — within-dimension metric ↔ imperial (volume↔volume, weight↔weight). Return `Result` for incompatible dimensions. **Cross-dimension (cup of flour → g) is explicitly v4** — guard it out.
- [x] `toCanonical(quantity, unit)` — normalize to base unit (volume → ml, weight → g) for the standardised-display toggle.
- [x] `formatQuantity(quantity, unit, system)` — display helper (rounding rules, fraction vs decimal).

### 1.3 Error model
- [x] Typed domain errors (e.g. `IncompatibleUnitsError`) flowing through `Result`.

---

## Phase 2 — Persistence (`apps/api`)

### 2.1 Drizzle schema & migrations
- [x] Flesh out `src/db/schema.ts`: `recipes`, `ingredients`, `steps`, `recipe_photos` (mirror the core model; store amounts in entered + canonical form).
- [x] Set up the Postgres client (`postgres` + `drizzle-orm`) with a singleton connection.
- [x] Generate + apply initial migration (`db:generate` / `db:migrate`); document local Postgres setup in README.

### 2.2 Repository pattern
- [x] `RecipeRepository` interface (domain-facing) + Drizzle implementation. Domain never imports the ORM directly.
- [x] Map DB rows ↔ core domain types; Zod-parse on the way out.
- [x] In-memory repository implementation for tests.

---

## Phase 3 — API (`apps/api`, Hono)

- [x] Recipe routes: `POST /recipes`, `GET /recipes`, `GET /recipes/:id`, `PUT /recipes/:id`, `DELETE /recipes/:id`.
- [x] Search/filter on `GET /recipes`: query params for ingredient / tag / cuisine / max-time; Zod-validated.
- [x] `PATCH /recipes/:id` for favorite / rating / notes (lightweight updates).
- [x] Validate every edge: Zod parse request body + query; return typed error responses from `Result`.
- [x] Photo upload endpoint (`POST /recipes/:id/photos`) — local disk or S3-compatible store; store refs, not blobs, in DB.
- [x] CORS + error-handling middleware; structured logging (pino) baseline.
- [x] API integration tests (Vitest) using the in-memory repository.

---

## Phase 4 — Web foundation (`apps/web`)

- [x] Install + configure **TanStack Router** (file or code-based routes): `/`, `/recipes`, `/recipes/new`, `/recipes/:id`, `/recipes/:id/edit`.
- [x] Initialize **shadcn/ui** (deferred from scaffold); add base primitives: Button, Input, Textarea, Select, Card, Dialog, Badge, Toast.
- [x] App shell / layout: header, nav, responsive container.
- [x] Typed API client + TanStack Query hooks (`useRecipes`, `useRecipe`, `useCreateRecipe`, etc.); shares Zod types from `packages/core`.
- [x] Query/mutation error + loading UI conventions (toasts, skeletons).

---

## Phase 5 — Recipe features (UI)

### 5.1 CRUD
- [x] Recipe list page: cards with title, cuisine, time, rating, favorite toggle.
- [x] Recipe detail page: ingredients, steps, photos, metadata.
- [x] Recipe create/edit form: dynamic ingredient rows (quantity + unit + name), step list, tags, cuisine, difficulty, times, servings. Zod-validated, accessible labels/errors.
- [x] Delete with confirmation dialog.

### 5.2 Search & filter
- [x] Search bar + filter controls (ingredient / tag / cuisine / time) wired to the API query params.
- [x] Empty / no-results states.

### 5.3 Scaling & units
- [x] Serving scaler on the detail page (stepper/input) → live recalculated amounts via `scaleRecipe`.
- [x] Standardised-unit display toggle (entered units ↔ canonical ml/g) via `toCanonical`.
- [x] Metric ↔ imperial toggle via `convertUnit` (within-dimension only).

### 5.4 Photos, notes, favorites, ratings
- [x] Photo upload + gallery on recipe (and optional per-step photo).
- [x] Notes field; favorite toggle; star rating control — all persisted via `PATCH`.

---

## Phase 6 — PWA & offline

- [x] PWA manifest + icons; installable.
- [x] Service worker (e.g. `vite-plugin-pwa`) — app-shell precache + **offline reads** of cached recipes (writes stay online in v1; offline writes are v5).
- [x] Verify: load a recipe online, go offline, reopen it.

---

## Phase 7 — Testing, a11y, CI

- [x] Unit (Vitest): full coverage of scaling, conversion, canonical normalization, formatting in `packages/core`.
- [x] Component (RTL): recipe form (validation, ingredient rows), list, detail, scaler toggle.
- [x] a11y baseline: semantic markup, keyboard operability, focus management in dialogs; `axe` checks in component tests.
- [x] **GitHub Actions CI**: `bun install` → `lint` (Biome) → `typecheck` → `test`. Gate PRs on green.
- [x] (Optional) Playwright smoke test for the create→view→scale flow.

---

## Definition of Done (v1)

- [x] CRUD a recipe end-to-end through the UI.
- [x] Search/filter returns the right recipes.
- [x] Scale a recipe to a different serving count; amounts recalc correctly.
- [x] Standardised-unit + metric/imperial toggles work (within-dimension).
- [x] A previously viewed recipe is readable offline.
- [x] CI is green (lint + typecheck + tests, incl. a11y checks).
