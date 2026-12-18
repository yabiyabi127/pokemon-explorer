# Pokémon Explorer

A team-oriented microfrontend application for exploring Pokémon and berries, with official reference data from PokéAPI and a PostgreSQL-backed catalog of user-created entries.

The current implementation uses **pnpm + Turborepo**, **Next.js Multi-Zones**, typed API contracts, and **client-side catalog fetching with TanStack Query**. Resource detail pages remain server-rendered.

## Contents

- [Features](#features)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
- [Environment configuration](#environment-configuration)
- [Available commands](#available-commands)
- [API standard](#api-standard)
- [Data flow and state management](#data-flow-and-state-management)
- [Database and images](#database-and-images)
- [Testing and CI](#testing-and-ci)
- [Development standards](#development-standards)
- [Troubleshooting](#troubleshooting)
- [Deployment and security](#deployment-and-security)
- [Further documentation](#further-documentation)

## Features

| Capability                         | Pokémon                                  | Berries                                                  |
| ---------------------------------- | ---------------------------------------- | -------------------------------------------------------- |
| Browse official and custom records | Yes                                      | Yes                                                      |
| Search and pagination              | Yes (24 items/page)                      | Yes (20 items/page)                                      |
| Detail page                        | Types, abilities, dimensions, base stats | Growth properties, size, firmness, flavors, item effects |
| Create and persist custom records  | Yes                                      | Yes                                                      |
| Official image source              | PokéAPI official artwork / sprite        | PokéAPI related Item sprite                              |
| Loading, empty and error states    | Yes                                      | Yes                                                      |

Official data remains owned by PokéAPI; only custom records are persisted in PostgreSQL.

## Technology stack

| Technology                         | Role                                                              |
| ---------------------------------- | ----------------------------------------------------------------- |
| Node.js 24.22.3                    | JavaScript runtime (see `.nvmrc`)                                 |
| pnpm 12.21.0                       | Workspace package manager                                         |
| Turborepo 2.x                      | Task orchestration and monorepo build caching                     |
| Next.js 16.5.2 (App Router)        | Applications, routing, BFF Route Handlers, Server Actions and SSR |
| React 19.2.0                       | User interface                                                    |
| TypeScript 5.x                     | Static types                                                      |
| TanStack Query 5.x                 | Client server-state management                                    |
| Zod 4.x                            | Runtime request and response validation                           |
| Tailwind CSS 3.x                   | Styling and shared UI primitives                                  |
| PostgreSQL 17                      | Custom-record persistence                                         |
| Docker Compose                     | Local database environment                                        |
| Vitest / Playwright                | Unit and end-to-end tests                                         |
| ESLint / Prettier / GitHub Actions | Code quality and CI                                               |

Versions are declared in the workspace manifests and resolved by `pnpm-lock.yaml`.

## Architecture

### Next.js Multi-Zones

The shell provides one public entry point and routes requests to the owning Next.js zone. Each zone owns its features, API routes, runtime, and deployment.

```mermaid
flowchart LR
    User[Browser] --> Shell["Shell :3000"]
    Shell -->|/pokemon and /pokemon/*| Pokemon["Pokémon zone :3001"]
    Shell -->|/berries and /berries/*| Berry["Berries zone :3002"]
    Pokemon --> API["PokéAPI"]
    Berry --> API
    Pokemon --> DB[("PostgreSQL")]
    Berry --> DB
```

| Application    | Responsibility                            | Local origin          | Public route |
| -------------- | ----------------------------------------- | --------------------- | ------------ |
| `apps/shell`   | Homepage, shared navigation, routing host | http://localhost:3000 | `/`          |
| `apps/pokemon` | Pokémon catalog, detail, create, BFF      | http://localhost:3001 | `/pokemon`   |
| `apps/berries` | Berries catalog, detail, create, BFF      | http://localhost:3002 | `/berries`   |

Use the shell origin for the normal user experience and BFF requests. Direct zone origins are useful during development and troubleshooting.

- The shell rewrites each zone's root, nested routes, and API routes.
- Static assets use separate prefixes: `/pokemon-static/*` and `/berries-static/*`.
- Cross-zone navigation uses ordinary anchors; in-zone navigation uses Next.js `Link`.
- Cross-zone navigation performs a full document navigation. Each zone has its own QueryClient.
- Server Actions allow the configured browser-facing `APP_ORIGIN`.

This is Multi-Zones path-based composition, not runtime Module Federation. The zones share workspace packages at build time rather than importing one another's feature internals.

### Rendering strategy

| Route or operation                   | Strategy                                   | Reason                                                              |
| ------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------- |
| `/`                                  | Static homepage                            | No catalog data required                                            |
| `/pokemon`, `/berries`               | Static page frame + Suspense + CSR catalog | Interactive search and pagination use a consistent typed client API |
| `/pokemon/[name]`, `/berries/[name]` | SSR / Server Component                     | Fetch resource details on the server and render the detail view     |
| `/pokemon/new`, `/berries/new`       | Client form + Server Action                | Interactive form and validated persistence                          |

Catalog data is not server-prefetched or dehydrated into the initial HTML. This simplifies client-side fetching, but list content without JavaScript and initial list SEO are reduced; detail SSR remains in place.

## Repository structure

```text
pokemon-explorer/
├── apps/
│   ├── shell/                         # Routing host / landing page
│   ├── pokemon/                       # Pokémon Next.js zone
│   │   └── src/
│   │       ├── app/
│   │       │   ├── query-provider.tsx
│   │       │   └── pokemon/
│   │       │       ├── page.tsx
│   │       │       ├── [name]/page.tsx
│   │       │       ├── new/page.tsx
│   │       │       └── api/v1/pokemon/
│   │       │           ├── route.ts
│   │       │           └── [slug]/route.ts
│   │       └── features/pokemon/
│   │           ├── client/
│   │           ├── server/
│   │           ├── components/
│   │           ├── types/
│   │           └── utils/
│   └── berries/                       # Analogous Berries zone
├── packages/
│   ├── api-client/                    # Shared typed HTTP client
│   ├── contracts/                     # Zod schemas and inferred types
│   ├── database/                      # PostgreSQL repositories and migrations
│   ├── domain/                        # Pure search / pagination utilities
│   ├── pokeapi/                       # Server-only upstream API integration
│   └── ui/                            # Shared UI primitives and navigation
├── docs/                              # Architecture and engineering guides
│   └── decisions/                     # Architecture Decision Records (ADRs)
├── scripts/                           # Database migrations
├── tests/e2e/                         # Playwright journeys
├── .github/workflows/ci.yml           # Continuous integration
├── .env.example                       # Environment variable template
├── docker-compose.yml                 # PostgreSQL service
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── turbo.json
├── package.json
├── CONTRIBUTING.md
├── SECURITY.md
└── README.md
```

### Shared package responsibilities

| Package                        | Responsibility                                                         |
| ------------------------------ | ---------------------------------------------------------------------- |
| `@pokemon-explorer/ui`         | Reusable, accessible presentation primitives; no feature data fetching |
| `@pokemon-explorer/contracts`  | Request/response contracts, validation and shared data types           |
| `@pokemon-explorer/api-client` | Native fetch wrapper, JSON/envelope/payload validation, typed errors   |
| `@pokemon-explorer/domain`     | Pure framework-independent business helpers                            |
| `@pokemon-explorer/pokeapi`    | Server-only external API calls, response validation and cache policy   |
| `@pokemon-explorer/database`   | Server-only connection pool, repositories, SQL and migrations          |

### Feature module example

```text
apps/pokemon/src/features/pokemon/
├── client/
│   ├── pokemon.api.ts                  # Typed browser-facing API
│   ├── pokemon.keys.ts                 # Query key factory
│   ├── pokemon.queries.ts              # Query hooks
│   └── pokemon.mutations.ts            # Mutation hooks
├── server/
│   ├── catalog.ts                      # Server catalog orchestration
│   ├── create-pokemon.action.ts         # Validated write boundary
│   └── pokemon-detail-view-model.ts     # Detail mapping
├── components/                         # Feature UI and colocated UI hooks
├── types/                              # Feature-specific types
└── utils/                              # Pure feature helpers
```

The Berries feature follows the same convention using `berry.api.ts`, `berry.keys.ts`, `berry.queries.ts`, `berry.mutations.ts`, and `create-berry.action.ts`.

The `client/` and `server/` names are team conventions, not Next.js execution directives. Use the actual component/module boundary, `"use client"`, `"use server"`, and `server-only` where appropriate. Never import the database or raw PokéAPI service directly into browser code.

## Getting started

All commands below are run from the repository root in **Windows PowerShell**. For an existing working installation, do not recreate the environment file or reset the database.

### 1. Prerequisites

- Git
- Node.js 24.22.3
- pnpm 12.21.0
- Docker Desktop with its Linux engine running
- An internet connection to PokéAPI

Verify the installed tools:

```powershell
node --version
pnpm --version
docker version
docker compose version
```

If pnpm is missing, install the pinned version using the Corepack or pnpm installation method supported by your Node setup. For a setup where Corepack is installed:

```powershell
corepack enable
corepack prepare pnpm@12.21.0 --activate
```

### 2. Install the workspace dependencies

```powershell
pnpm install --frozen-lockfile
```

Use the committed lockfile for reproducible installs. If you intentionally change dependencies, regenerate and review the lockfile. Do not delete it to troubleshoot unrelated runtime issues.

### 3. Configure local environment

```powershell
if (-not (Test-Path .env)) {
  Copy-Item .env.example .env
}
```

Review `DATABASE_URL` against the actual Docker host port before starting migrations. See [Environment configuration](#environment-configuration).

### 4. Start PostgreSQL and migrate

Open Docker Desktop, wait for its engine, and run:

```powershell
docker info
pnpm db:up
docker compose ps
pnpm db:migrate
```

Wait until the PostgreSQL service is ready before running the migration. The committed database migration creates the custom catalogs; already-applied migrations are tracked and skipped.

### 5. Start the applications

```powershell
pnpm dev
```

Open **http://localhost:3000**.

| Page            | URL                                   |
| --------------- | ------------------------------------- |
| Homepage        | http://localhost:3000                 |
| Pokémon catalog | http://localhost:3000/pokemon         |
| Pokémon detail  | http://localhost:3000/pokemon/pikachu |
| Create Pokémon  | http://localhost:3000/pokemon/new     |
| Berries catalog | http://localhost:3000/berries         |
| Berry detail    | http://localhost:3000/berries/cheri   |
| Create Berry    | http://localhost:3000/berries/new     |

To work on individual zones, open separate terminals and use:

```powershell
pnpm dev:shell
pnpm dev:pokemon
pnpm dev:berries
```

All three should be running for a complete shell-based experience.

## Environment configuration

Refer to `.env.example`. The root `.env` is used by the migration script.

| Variable           | Local value / purpose                                                    | Consumer                     |
| ------------------ | ------------------------------------------------------------------------ | ---------------------------- |
| `APP_ORIGIN`       | `http://localhost:3000` — public origin / permitted Server Action origin | Zones                        |
| `POKEMON_ZONE_URL` | `http://localhost:3001`                                                  | Shell                        |
| `BERRIES_ZONE_URL` | `http://localhost:3002`                                                  | Shell                        |
| `POKEAPI_BASE_URL` | `https://pokeapi.co/api/v2`                                              | Pokémon & Berries            |
| `DATABASE_URL`     | PostgreSQL connection string with the correct host port                  | Pokémon & Berries, migration |
| `DB_POOL_MAX`      | `10` — maximum pool connections per app instance                         | Pokémon & Berries            |

**Local database-port check:** the reviewed Docker Compose configuration maps host port **5433** to container port **5432**. Its older `.env.example` uses port 5432. Run `docker compose port postgres 5432` and make the URL use the actual host port. For the default mapping in that Compose file, the local development URL is:

```dotenv
DATABASE_URL=postgresql://pokemon_explorer:pokemon_explorer@localhost:5433/pokemon_explorer
```

If the working local configuration uses a different host port, retain it. The example credentials are development defaults only.

Next.js zone processes run from their application directories. If variables in the root `.env` are not available to the zone runtime, configure the relevant values in `apps/pokemon/.env.local`, `apps/berries/.env.local`, and, for custom rewrite destinations, `apps/shell/.env.local`, or supply them through the runtime environment. Restart affected apps after changing their environment. Keep the migration and the zones pointed at the same database.

Never commit real `.env` files, database URLs containing production secrets, or private service credentials. Do not prefix secrets with `NEXT_PUBLIC_`.

## Available commands

| Command                                                        | Purpose                                                                 |
| -------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `pnpm dev`                                                     | Start all three zone applications                                       |
| `pnpm dev:shell`, `pnpm dev:pokemon`, `pnpm dev:berries`       | Start an individual app in development                                  |
| `pnpm build`                                                   | Build the workspace using Turbo                                         |
| `pnpm start:shell`, `pnpm start:pokemon`, `pnpm start:berries` | Start production-built apps in separate terminals                       |
| `pnpm lint`                                                    | Run ESLint                                                              |
| `pnpm typecheck`                                               | Check TypeScript                                                        |
| `pnpm test`                                                    | Run unit tests                                                          |
| `pnpm test:e2e`                                                | Run Playwright end-to-end tests                                         |
| `pnpm format`                                                  | Format the repository with Prettier                                     |
| `pnpm format:check`                                            | Check formatting without modifying files                                |
| `pnpm db:up`                                                   | Start PostgreSQL                                                        |
| `pnpm db:migrate`                                              | Apply pending SQL migrations                                            |
| `pnpm db:down`                                                 | Stop the Compose service without deleting its volume                    |
| `pnpm db:reset`                                                | Delete local database volume, recreate it and migrate (**destructive**) |

Use `pnpm db:reset` only when you intentionally want to delete all local custom records.

## API standard

### Versioned BFF endpoints

Browser reads use the zone-owned Backend-for-Frontend (BFF) Route Handlers, reached through the shell.

| Method | Endpoint                            | Response type           |
| ------ | ----------------------------------- | ----------------------- |
| GET    | `/pokemon/api/v1/pokemon?q=&page=1` | `PokemonListResponse`   |
| GET    | `/pokemon/api/v1/pokemon/:slug`     | `PokemonDetailResponse` |
| GET    | `/berries/api/v1/berries?q=&page=1` | `BerryListResponse`     |
| GET    | `/berries/api/v1/berries/:slug`     | `BerryDetailResponse`   |

Create operations are intentionally **Server Actions**, not a duplicate REST POST endpoint.

| Action                      | Request                      | Response data                 |
| --------------------------- | ---------------------------- | ----------------------------- |
| `createCustomPokemonAction` | `CreateCustomPokemonRequest` | `CreateCustomPokemonResponse` |
| `createCustomBerryAction`   | `CreateCustomBerryRequest`   | `CreateCustomBerryResponse`   |

### Standard response envelope

```ts
type ApiResponse<T> =
  | { success: true; data: T; meta?: { requestId: string } }
  | {
      success: false;
      error: {
        code: string;
        message: string;
        details?: unknown;
      };
      meta?: { requestId: string };
    };
```

The authoritative schemas and types live in `packages/contracts`. A list request contains `q: string` and `page: number`. The BFF validates a maximum 80-character search string and a page integer from 1 through 10,000. Browser URL values are normalized by `readCatalogListRequest`.

Example list response (illustrative fixture):

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 25,
        "name": "pikachu",
        "slug": "pikachu",
        "source": "official",
        "imageUrl": null,
        "types": ["electric"]
      }
    ],
    "currentPage": 1,
    "pageSize": 24,
    "totalItems": 1,
    "totalPages": 1,
    "hasPrevious": false,
    "hasNext": false
  },
  "meta": {
    "requestId": "example-request-id"
  }
}
```

Example error response:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The Pokémon list request is invalid."
  },
  "meta": {
    "requestId": "example-request-id"
  }
}
```

- `200`: successful GET.
- `400`: invalid list request.
- `404`: detail resource not found.
- `502`: catalog/detail server or dependency failure as implemented by the current BFF.
- Server Actions represent application errors via the same envelope instead of an independent public REST status convention.

The shared `requestApi` fetch helper parses JSON, validates the envelope and endpoint data with Zod, returns typed data, and raises `ApiClientError` for invalid or failed responses. Use the request ID to correlate Route Handler or Server Action failures with server logs.

## Data flow and state management

### Catalog reads (CSR)

```mermaid
flowchart TD
    Page["Static page frame + Suspense"] --> Component["Catalog Client Component"]
    URL["URL q / page"] --> Component
    Component --> Hook["usePokemonList / useBerryList"]
    Hook --> Query["TanStack Query cache"]
    Query --> Service["pokemonApi / berryApi"]
    Service --> Client["Shared requestApi + Zod"]
    Client --> Route["BFF GET Route Handler"]
    Route --> Catalog["Server catalog service"]
    Catalog --> Poke["PokéAPI index + visible item detail"]
    Catalog --> Database["PostgreSQL custom records"]
```

On a cache miss the query hook calls the feature API service. The service supplies the URL, response schema and abort signal to `requestApi`. The server combines the official index with custom records, sorts and filters the result, paginates it, then enriches only visible official records with detail data. The response returns through the validation layer into React Query and the catalog UI.

### Search, pagination and browser history

- Search input uses local React state and a **350 ms debounce**.
- URL query parameters `q` and `page` are the source of truth.
- A new search calls `history.replaceState` and resets the page to 1.
- Pagination uses `history.pushState`; browser Back/Forward restores the corresponding URL/query key.
- A change of query key triggers fetching as required without a new catalog Server Component fetch.
- Pagination can retain previous cards only for the same search. New searches show loading until their own results arrive.
- Pagination controls are disabled while placeholder data is displayed.
- Official catalog search guarantees matching resource names; official Pokémon types and Berry firmness are enriched after filtering, so field-based search on official records is not comprehensive.

### React Query configuration

```ts
["pokemon", "list", { q, page }][("berries", "list", { q, page })];
```

Use the key factories instead of writing ad hoc keys.

| Setting                                | Value                         |
| -------------------------------------- | ----------------------------- |
| Catalog stale time                     | 5 minutes                     |
| Cache garbage collection time          | 30 minutes (inactive queries) |
| Query retry                            | 1                             |
| Refetch on window focus                | Disabled                      |
| Mutation retry                         | 0                             |
| Optional client detail hook stale time | 30 minutes                    |

| State                                          | Owner                               |
| ---------------------------------------------- | ----------------------------------- |
| Catalog data, fetch lifecycle, mutation status | TanStack Query                      |
| Search text and pagination                     | URL state                           |
| Temporary form inputs, dialogs, transient UI   | React local state / colocated hooks |
| Official reference data                        | PokéAPI                             |
| Custom entries                                 | PostgreSQL                          |

No Redux, Zustand or Jotai is required for the current application. Do not add global client state unless a concrete feature requires it.

### Resource details (SSR)

```text
[name]/page.tsx
  -> server/catalog.ts
  -> PokéAPI or PostgreSQL
  -> feature detail view model
  -> detail presentation component
```

The detail route loads data on the server. Optional client detail query hooks and BFF endpoints exist for future consumers, but current detail pages do not use them.

### Create custom records

```mermaid
flowchart TD
    Form["Client form + colocated hook"] --> Mutation["useMutation"]
    Mutation --> Action["Server Action"]
    Action --> Validate["Zod validation + official-name check"]
    Validate --> Repo["Database repository"]
    Repo --> DB[("PostgreSQL")]
    DB --> Result["ApiResponse"]
    Result --> Refresh["revalidatePath + invalidateQueries"]
```

The Server Action checks official-name collisions and repository uniqueness constraints. Successful writes revalidate the corresponding catalog route and invalidate only the affected list query family (for example, `pokemonKeys.lists()`). Validation and duplicate-name errors remain part of the standard envelope.

### Server caching

PokéAPI indexes and reference details use a separate server-side fetch cache (24 hours). The BFF sends non-cacheable responses; React Query manages the browser catalog cache. Custom records are read directly from PostgreSQL so recent writes are visible.

## Database and images

- Docker Compose starts PostgreSQL with a persistent named volume.
- Migrations are stored in `packages/database/migrations/` and tracked in `_schema_migrations`.
- Custom records use UUID-based slugs and unique case-insensitive name indexes.
- Repositories use parameterized SQL. No browser component connects to PostgreSQL.
- Official names are not inserted into custom tables or written to PokéAPI.
- Pokémon artwork is read from official-artwork sprites, with `front_default` as the alternative.
- Berries obtain sprites through the related Item resource; do not assume the Berry endpoint itself contains a sprite.
- Catalog image rendering uses the image hotfix with `unoptimized` and an error fallback. Custom entries or unavailable images can use the fallback.
- Optional per-item enrichment failures do not prevent the entire catalog from displaying, but failure to fetch the official index or custom-record list can fail the catalog request.

## Testing and CI

Run the following from the root before opening a pull request:

```powershell
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Install the Playwright browser once, then run the E2E suite:

```powershell
pnpm exec playwright install chromium
pnpm test:e2e
```

The Playwright configuration targets `http://localhost:3000`, starts `pnpm dev` when needed, and can reuse an existing local server. To smoke-test a production build locally, run `pnpm build`, start all three production apps with the `pnpm start:*` commands in separate terminals, then run the E2E tests against that running shell.

The CSR suite mocks BFF catalog responses to test search, pagination, browser history, cache reuse, loading/empty/error/retry behavior without depending on live PokéAPI or PostgreSQL. Additional tests check invalid list parameters through the shell. Keep manual or dedicated integration tests for real database writes, official images, and full live upstream behavior.

GitHub Actions currently performs frozen dependency installation, formatting checks, lint, typechecking, unit tests and production build. Playwright execution is a separate command rather than a step in the current CI workflow.

Last recorded validation of the CSR patch: lint and typecheck 9/9, 48 unit tests, production builds 3/3, and 7 Playwright tests. The local owner subsequently confirmed that the applications run. This is historical verification, not a new test result for every local modification.

## Development standards

### Responsibilities and imports

- Keep the owning zone responsible for its routes and feature presentation.
- Use `workspace:*` for shared internal packages, with dependencies declared in the consuming package.
- Prefer strict TypeScript and avoid `any` for request/response payloads.
- Keep runtime contracts in Zod and infer their TypeScript types.
- Keep presentation in components; extract non-trivial interactive behavior into colocated, feature-named hooks.
- Do not create a custom hook for a purely presentational component.
- Keep Next.js Server Components free of client-only hooks.
- Use the typed API service and query-key factories; do not call external JSON APIs from browser components.
- Validate writes on the server even if client validation already passed.
- Add tests at the appropriate boundary. Do not add a new dependency without an actual need.

### Naming rules

| Item                     | Convention                                                                        |
| ------------------------ | --------------------------------------------------------------------------------- |
| Component identifier     | PascalCase, e.g. `PokemonSearch`                                                  |
| File / folder            | kebab-case, e.g. `pokemon-search.tsx`                                             |
| Hook                     | `usePokemonSearch` / `use-pokemon-search.ts`                                      |
| Typed API / keys / hooks | `pokemon.api.ts`, `pokemon.keys.ts`, `pokemon.queries.ts`, `pokemon.mutations.ts` |
| Server Action            | `create-pokemon.action.ts`                                                        |
| Repository               | `pokemon.repository.ts`                                                           |
| Schema                   | `catalog.schema.ts`                                                               |
| Test                     | `*.test.ts` or `*.spec.ts`                                                        |

### Adding a feature or endpoint

1. Identify the owning zone and the data boundary.
2. Define or update Zod request and response contracts.
3. Implement pure reusable domain helpers only when needed.
4. Implement server-only data access and catalog/service orchestration.
5. Implement a BFF Route Handler for reads or a Server Action for writes.
6. For browser reads, add a typed API method, query key, and React Query hook; for writes, add a mutation hook.
7. Connect the feature component, including loading, empty, error, and success states.
8. Test the behavior and update the relevant docs.

Add a new sequential SQL migration instead of modifying an already-applied migration. Keep the data migration backward-compatible when feasible.

### Git workflow

Use short-lived branches, focused commits and code review.

```powershell
git switch -c docs/update-root-readme
git status --short
git diff -- README.md
git add README.md
git commit -m "docs: document Pokemon Explorer architecture and development"
```

Examples of Conventional Commit-style messages:

- `feat(pokemon): add catalog filter`
- `fix(berries): handle unavailable item sprite`
- `test(domain): cover pagination boundaries`
- `docs(api): describe response contract`

Before a PR, run the quality checks, document required configuration/migrations and review the staged files. Include an ADR when changing architecture. Do not commit credentials, build artifacts or unrelated formatting changes.

## Troubleshooting

### HTTP 502 on Pokémon or Berries catalog

The catalog fetches both the official index and custom records. If PostgreSQL or the upstream index is unavailable, the BFF may return `POKEMON_CATALOG_FAILED` or `BERRY_CATALOG_FAILED`.

Check Docker and the database first:

```powershell
docker info
pnpm db:up
docker compose ps
docker compose port postgres 5432
```

Then verify that `DATABASE_URL` uses the mapped host port, migrations have been applied, and the zone has its runtime environment variables.

Compare the direct zone and shell responses:

```powershell
curl.exe -i "http://localhost:3001/pokemon/api/v1/pokemon?q=&page=1"
curl.exe -i "http://localhost:3002/berries/api/v1/berries?q=&page=1"
curl.exe -i "http://localhost:3000/pokemon/api/v1/pokemon?q=&page=1"
curl.exe -i "http://localhost:3000/berries/api/v1/berries?q=&page=1"
```

If both direct and shell requests fail, inspect the owning zone's terminal for `[API:<requestId>]` logs and check the dependency that failed. If the direct request works but the shell fails, verify the zone origin and shell rewrites. A successful PokéAPI response alone does not prove that PostgreSQL works.

Do not delete Docker volumes, reinstall dependencies, or reset credentials merely because Docker Desktop is stopped.

### Docker Linux engine is unavailable

If the command reports a missing `dockerDesktopLinuxEngine` named pipe on Windows, open Docker Desktop, wait for the engine to become ready, then rerun `docker info` and `pnpm db:up`.

### Database connection refused or migration fails

Check `docker compose ps`, `docker compose logs postgres`, the mapped host port and the configured database URL. Ensure that PostgreSQL is ready and the environment points at the same database for migrations and both zones.

### Official images missing

Inspect browser network errors and the `imageUrl` from the BFF response. Confirm that the official sprite URL is reachable, that the appropriate static asset rewrite is present, and that the image fallback remains intact. Remember that Berry sprites originate from the related Item response.

### Create form fails or a record does not appear

Check the standard error envelope and `[Action:<requestId>]` logs. Confirm the public `APP_ORIGIN`, validate all submitted fields, verify uniqueness and database connectivity, and confirm that successful mutations invalidate the matching list query key. Search for the new custom record if it is outside the current page.

### Installation blocks a dependency build script

Review the pnpm message and the existing `allowBuilds` configuration in `pnpm-workspace.yaml`. The reviewed workspace explicitly permits esbuild. Only approve trusted and required scripts; do not bypass the workspace safety configuration indiscriminately.

## Deployment and security

Deploy the shell, Pokémon zone, and Berries zone as separate Next.js services or platform projects. Configure the shell's rewrite destinations and the common public `APP_ORIGIN`, keep PostgreSQL private, migrate the database once before deploying dependent versions, and verify the end-to-end public routes.

The present repository is a development baseline, not a fully hardened public production service. Before exposing create actions publicly, implement authentication, authorization, record ownership, rate limiting, audit logging, monitoring and tested database backups. The current actions are intentionally open; don't assume they provide tenant isolation.

The agreed next monorepo exploration is a separate Nx version, after the Turborepo version is stable. Do not combine that migration with unrelated fixes.

## Further documentation

| Document                                                     | Purpose                                               |
| ------------------------------------------------------------ | ----------------------------------------------------- |
| [Architecture](docs/architecture.md)                         | Zone ownership, rendering, data flow and caching      |
| [API and state management](docs/api-and-state-management.md) | API contracts, query keys, client API and mutations   |
| [Multi-Zones ADR](docs/decisions/0001-multi-zones.md)        | Architecture decision record                          |
| [Development](docs/development.md)                           | Engineering conventions and development workflow      |
| [Data model](docs/data-model.md)                             | Database design and record ownership                  |
| [Testing](docs/testing.md)                                   | Testing strategy                                      |
| [Deployment](docs/deployment.md)                             | Deployment responsibilities and operational hardening |
| [Contributing](docs/contributing.md)                         | Team contribution standards                           |
| [Security](docs/security.md)                                 | Security considerations                               |

## Source attribution

Official Pokémon and berry reference data is provided by [PokéAPI](https://pokeapi.co/). Pokémon names and artwork belong to their respective rights holders. This is an independent educational/demo project and is not affiliated with or endorsed by the official Pokémon franchise.
