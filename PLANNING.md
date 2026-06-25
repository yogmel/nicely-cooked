# Cookbook & Meal Planner — Project Spec

## 1. Foundation

### 1.1 Tech Stack

**Architecture:** React + Vite SPA talking to a thin Hono API over HTTPS — clean front/back separation that makes the AI service boundary explicit and easy to demo.

| Layer             | Choice                                                        | Notes                                                            |
| ----------------- | ------------------------------------------------------------- | ---------------------------------------------------------------- |
| Language          | TypeScript (strict)                                           | Shared types across front/back                                   |
| Frontend          | React 19 + Vite (SPA)                                         | TanStack Router, TanStack Query for server state                 |
| UI                | Tailwind CSS + shadcn/ui                                      | Accessible primitives out of the box                             |
| Backend           | Hono on Bun                                                   | TypeScript-first router + middleware; web-standard, edge-capable |
| Schema/validation | Zod                                                           | Single source of truth for types at every I/O edge               |
| Database          | PostgreSQL + Drizzle ORM                                      | TS-first, migration-friendly                                     |
| Jobs / queue      | BullMQ + Redis                                                | Introduced in v3 for async media                                 |
| AI                | Vercel AI SDK (provider-agnostic)                             | Behind our own adapter — never called directly                   |
| Nutrition data    | Open Food Facts (EU-strong) + USDA FDC fallback               | Source of truth for calories, **not** the LLM                    |
| Testing           | Vitest, React Testing Library, Playwright                     | Full pyramid                                                     |
| Lint/format       | Biome                                                         | Single fast tool; _ESLint + Prettier alt_                        |
| Observability     | Sentry (errors) + Grafana Cloud (LLM telemetry)               | pino structured logs; both on free tiers                         |
| CI/CD             | GitHub Actions                                                | Lint + typecheck + test + eval gates                             |
| Hosting           | Vercel/Netlify (web) + Railway (API, Postgres, Redis, worker) | Render = predictable-billing alt                                 |

### 1.2 Code Style

- TypeScript `strict`; no `any` without an inline justification comment.
- Functional components and hooks; named exports; feature-folder structure.
- Conventional Commits.
- Zod schemas are the single source of truth — types are _derived_ from schemas, never hand-written in parallel.
- Biome for lint + format, enforced in CI.

### 1.3 Code Patterns

- **AI behind an interface.** Domain code calls `recipeImporter.import(source)` / `nutrition.estimate(ingredients)` and never imports a provider SDK. Provider lives in a swappable adapter. This is the load-bearing architectural decision.
- **Framework-free domain.** The recipe ↔ plan ↔ shopping-list ↔ pantry model lives in plain TS modules, decoupled from React/Hono. Pure functions for serving-scaling, unit conversion, and shopping-list aggregation — trivially unit-testable.
- **Repository pattern** for persistence; domain never touches the ORM directly.
- **Server state via TanStack Query**; minimal global client state.
- **Result types** for fallible operations (imports, AI calls, DB matches) — explicit success/error, no thrown surprises across boundaries.
- **Validate at every edge.** Zod parse on all external input: API requests, LLM output, third-party responses.

### 1.4 Repository Structure

**Single monorepo with Bun workspaces** — not two repos, not one undifferentiated package. The shared Zod schemas force this: schemas are the single source of truth and both sides import the same package, so types can't drift. A change to an API contract and its React consumer lands in one atomic commit.

```
/
  apps/
    web/        # React 19 + Vite
    api/        # Hono on Bun
  packages/
    core/       # Zod schemas + domain model + pure functions (framework-free, the testable heart)
    ai/         # provider-agnostic AI service + adapter (added in v3; may start inside api/)
  package.json  # workspace root (Bun `workspaces`)
```

- `packages/core` is the visible artifact of "domain isolated from framework" — the recipe ↔ plan ↔ shopping-list ↔ pantry model plus the pure functions (scaling, conversion, aggregation), depended on by `api` and reusable by `web`.
- **Monorepo ≠ coupled deployment.** The §5 split holds: Vercel/Netlify builds `apps/web`, Railway builds `apps/api`, each pointing at its own subdirectory as build root. One repo, two independent deploys.
- Turborepo (task caching) is optional — add it only if builds get slow; overkill to start.

---

## 2. Feature List (functionalities)

Catalog of what _can_ exist. Each version (§4) selects a subset.

**Cookbook**

- Recipe CRUD with structured model (ingredient = quantity + unit + name; steps; prep/cook time; servings; difficulty; tags; cuisine)
- Photos per recipe (and per step)
- Search & filter by ingredient / tag / cuisine / time
- Serving scaling (recalculate amounts)
- Unit conversion (metric ↔ imperial; volume ↔ weight for baking)
- Standardised-unit display toggle — render all amounts in one canonical system (volume → ml, weight → g) regardless of how entered. Within-dimension is pure; cross-dimension (cup of flour → g) is density-based and rides on the v4 food data.
- Cook-from-pantry suggestions — rank recipes by pantry coverage ("what can I make right now"); deterministic sort, optional AI combos. (Needs pantry → v2.)
- Notes, favorites, ratings

**Meal Planner**

- Week (primary) / day (secondary) calendar with meal slots (breakfast / lunch / dinner / snack)
- Assign recipes to slots (drag-and-drop)
- Portions per meal
- Ad-hoc meals — drop loose ingredients (e.g. rice + chicken) into a slot instead of a saved recipe; modeled as an inline ingredient list so it flows into the shopping list and calorie totals. Per-portion calorie estimate via the nutrition DB (→ v4).
- Recurring meals — recurrence rule on a slot (e.g. oatmeal every weekday)
- Reusable plan templates — stamp a whole reusable week
- Auto-fill: generate a week from constraints (variety, time budget, pantry)

**The Glue**

- Shopping list: aggregate ingredients across the plan, merge duplicates, sum quantities, group by store section
- Pantry / inventory: track stock; shopping list subtracts what you have
- Meal-prep mode: surface batch-cookable items + prep order
- Leftover tracking: N portions, carry extras forward

**AI**

- Recipe import — websites (JSON-LD first, AI fallback), images (vision), video (caption-first; audio/frame OCR as stretch)
- Calorie estimation — LLM parses ingredient → {quantity, unit, canonical food}, matched against nutrition DB, deterministic math; per-recipe and per-plan totals; estimate disclaimer in UI

**Collaboration**

- Auth
- Partner sharing / shared plans (Berlin ↔ Cologne)
- Cross-device sync

---

## 3. Technical Features (how we build)

- **Testing pyramid.** Vitest unit (scaling, conversion, aggregation — pure functions). RTL component (forms, lists). Playwright E2E (planner drag-drop, import flows). Each layer has a real reason here.
- **Accessibility.** a11y baseline; keyboard-operable drag-and-drop (not pointer-only); `axe` checks in CI.
- **Performance / CWV.** Budgets enforced; list virtualization at scale; image optimization; lazy routes.
- **PWA / offline.** Installable, offline reads — it's used in the kitchen, not at a desk.
- **Observability.** Sentry for errors (stack traces, grouping); structured logging (pino); every LLM call logged with input, output, model, tokens, latency, and computed cost, charted in **Grafana Cloud** — the concrete artifact behind "treat AI as an engineering cost."
- **CI/CD.** GitHub Actions gating lint + typecheck + tests; AI eval suite runs in CI.
- **AI-ops** (from v3): native structured outputs in strict mode + Zod validation + one repair retry; schema/prompt **versioning** recorded per call; held-out **eval set** of messy/multilingual inputs; **cost routing** (cheap path first, escalate on low confidence); response **caching** by input hash; **async job queue** for heavy media.

---

## 4. Versions

**Philosophy:** vertical slices, not horizontal layers. Every version is independently **deployable** and **usable** — you can ship it and stop, and it's a coherent product on its own. Later versions build on earlier _data models_ but never require a later version to be useful. No version is "build the backend" or "add tests" — each delivers end-to-end value.

---

### v1 — Cookbook (standalone recipe manager)

**Goal:** a personal recipe book you'd actually use. Type in recipes, find them, scale them, cook from them.

**Features:** Recipe CRUD (structured model) · photos · search & filter · serving scaling · unit conversion · **standardised-unit display toggle** (within-dimension: volume → ml, weight → g) · notes / favorites / ratings.

**Technical:** Vitest unit tests for scaling + conversion + canonical-unit normalization (the pure-function core) · RTL component tests for recipe forms/lists · a11y baseline · CI gates (lint + typecheck + test) · PWA shell + offline reads.

**Independently usable because:** it's a complete cookbook with zero dependency on planning or AI.

**Done when:** you can CRUD a recipe, search it, scale it to a different serving count, and read it offline — green CI.

---

### v2 — Meal Planner + Shopping List (the glue)

**Goal:** plan a week and walk out the door with a correct shopping list.

**Features:** week/day calendar with meal slots · drag-and-drop recipe assignment · portions per meal · **ad-hoc meals** (inline ingredient list in a slot) · **recurring meals** (recurrence rule per slot) · **cook-from-pantry suggestions** (deterministic pantry-coverage ranking) · shopping-list generation (aggregate, merge duplicates, sum quantities, group by store section) · pantry/inventory with subtraction.

**Technical:** integration tests for list aggregation (the meaty business logic) · Playwright E2E for the planner flow · **accessible** keyboard-operable drag-and-drop · list virtualization if recipe counts grow · meal-slot content modeled as a union (recipe ref | inline ingredient list) so aggregation stays uniform · pantry-coverage scoring (shared with v5 auto-fill).

**Independently usable because:** it turns v1's recipes into a weekly plan + shopping list — the core loop most meal apps never finish.

**Done when:** assign recipes across a week, generate a shopping list that correctly merges quantities and subtracts the pantry, fully keyboard-operable.

---

### v3 — AI Recipe Import

**Goal:** stop typing recipes in — import them.

**Sequence (first thing built = the boundary):**

1. Provider-agnostic AI service behind the interface — before any provider code.
2. **Website import** — JSON-LD (schema.org `Recipe`) parsed deterministically first; AI extraction only as fallback. _(no/low AI cost on the common path)_
3. **Caption-based video import** — pull the caption, run it through the same text-extraction path.
4. **Image import** — vision model, structured extraction from a photo/screenshot.
5. **Stretch:** video audio transcription + on-screen-text OCR.

**Technical (the AI-ops stack):** structured outputs strict mode + Zod validation + one repair retry · semantic validation (positive quantities, allowed units) · schema/prompt versioning per call · eval set in CI (messy, multilingual, e.g. "1 lata de leite condensado") · cost routing + caching · **BullMQ/Redis async jobs** for image/video with a status state machine + optimistic UI · full LLM call telemetry.

**Independently usable because:** it's a faster on-ramp into the v1 cookbook; everything still works without it.

**Done when:** paste a recipe URL or a video link and get a structured, validated recipe into the cookbook; heavy media runs async with visible job status; evals green in CI.

---

### v4 — AI Calorie Estimation

**Goal:** see calories per recipe and per planned week.

**Features:** LLM parses ingredient string → {quantity, unit, canonical food} · deterministic lookup against nutrition DB (source of truth) · fuzzy match with confidence score + human-confirmable fallback on weak matches · deterministic scaling/sum math · per-recipe and per-meal-plan totals · per-portion estimates for ad-hoc meals (same parser/DB) · cross-dimension unit display (cup of flour → g via food density data) · "estimate" disclaimers in UI.

**Technical:** reuses the v3 AI service + validation + eval harness (new eval cases for parsing/matching) · nutrition DB integration (Open Food Facts + USDA fallback) · match-confidence telemetry.

**Independently usable because:** it's an overlay on existing recipes and plans; remove it and v1–v3 are unchanged.

**Done when:** a recipe shows a calorie estimate sourced from the DB (not the model), a weak match prompts confirmation, and a planned week rolls up a total.

---

### v5 — Collaboration & Polish (stretch)

**Goal:** share with your partner and round off the experience.

**Features:** auth · shared plans / partner sharing · cross-device sync · plan templates (stamp a whole reusable week) · constraint-based auto-fill week · optional AI pantry-combo suggestions · meal-prep mode · leftover tracking · full offline PWA (writes, not just reads).

**Technical:** multi-user data model + authz · sync conflict handling · expanded E2E for collaborative flows.

**Independently usable because:** every prior version remains a complete single-user product; this layers sharing on top.

**Done when:** two accounts edit one shared weekly plan across devices.

---

## 5. Hosting & Observability

**Topology.** Four deployable pieces: the **web** app (static bundle on a CDN), the **API** (Hono service), **stateful services** (PostgreSQL + Redis), and a **worker** (queue consumer, from v3). Web and backend hosting are split.

**Hosting**

- **Web → Vercel or Netlify.** Free tier, git-push-to-deploy, a preview URL per PR, global CDN.
- **API + Postgres + Redis + worker → Railway.** Best DX, one-click Postgres + Redis, ~$5/mo Hobby (includes $5 usage credits, so a small app often lands near $5 total). _Alternative: Render — a real permanent free tier (web services cold-start after ~15 min idle; $7/mo to stay warm) and flat, predictable per-service billing._

**Observability**

- **Sentry** (free: 5K errors/mo, 1 user, 30-day retention) — errors and stack traces from day one.
- **Grafana Cloud** (free: 10K metric series, 50 GB logs, 3 users, 14-day retention) — dashboards for LLM cost/latency/tokens once AI lands. Familiar tooling from work.

**Flow.** Push to GitHub → Actions runs lint + typecheck + tests → on green, hosts auto-deploy. Web serves from CDN and calls the API over HTTPS; API connects to managed Postgres + Redis; the worker consumes the queue; secrets (LLM keys, DB URL) live as host env vars.

**Cost scales with the versions:**

| Version | New infra                                 | Rough monthly                                             |
| ------- | ----------------------------------------- | --------------------------------------------------------- |
| v1–v2   | Web (Vercel free) + API + Postgres        | **~$0–7** (Render free web service possible; Railway ~$5) |
| v3      | + Redis + worker (queue) + LLM API usage  | ~$5–15 infra + a few $ tokens                             |
| v4      | + nutrition API calls (mostly free tiers) | ≈ unchanged                                               |
| v5      | + auth/sync load                          | ~$10–25 as traffic grows                                  |

Observability stays on free tiers throughout. The first real infra cost arrives at **v3**, when async jobs introduce Redis + a worker.
