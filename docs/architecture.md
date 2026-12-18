# Architecture

## Goals

- Separate product capabilities so teams can own and deploy them independently.
- Keep shared code explicit, versionable, and small.
- Keep data access on the server, use CSR + React Query for interactive catalogs, and SSR for public resource details.
- Keep domain rules independent of Next.js and database implementation details.
- Make data mutations validated, observable, and testable.
- Avoid a component-library dependency; own the design primitives and accessibility behavior.

## System context

```mermaid
flowchart TD
  Browser[Browser] --> Shell[Shell / Next.js host]
  Shell -->|rewrite /pokemon/*| Pokemon[Pokémon zone]
  Shell -->|rewrite /berries/*| Berries[Berries zone]
  Pokemon --> PokeAPI[PokéAPI]
  Berries --> PokeAPI
  Pokemon --> DB[(PostgreSQL)]
  Berries --> DB
  Pokemon --> Shared[Shared workspace packages]
  Berries --> Shared
  Shell --> Shared
```

## Applications and ownership

### Shell (`apps/shell`)

Owns the landing page, global navigation, and URL routing to the two zones. It should not contain Pokémon or berry domain logic. It routes by path using Next.js rewrites.

### Pokémon zone (`apps/pokemon`)

Owns all `/pokemon/*` routes, Pokémon-specific presentation, search experience, detail pages, and the custom Pokémon Server Action. It can be deployed independently from the shell and berries zone.

### Berries zone (`apps/berries`)

Owns all `/berries/*` routes, berry-specific presentation, search experience, detail pages, and the custom berry Server Action. It can be deployed independently from the shell and Pokémon zone.

## Shared packages

| Package | Allowed responsibility | Must not contain |
|---|---|---|
| `@pokemon-explorer/ui` | Accessible primitives, shared header/footer, generic hooks | Product-specific data fetching or persistence |
| `@pokemon-explorer/contracts` | Runtime request/response schemas and inferred types | UI or database connection code |
| `@pokemon-explorer/api-client` | Typed browser fetch client and API envelope validation | Server-only repository access or domain logic |
| `@pokemon-explorer/domain` | Pure search, pagination, formatting helpers | Next.js, React, network or database access |
| `@pokemon-explorer/pokeapi` | Server-only API client, response validation, fetch cache policy | UI and custom-record persistence |
| `@pokemon-explorer/database` | PostgreSQL client, repositories, record mapping | Next.js route components and UI |

## Feature-level separation of concerns

Within each app, feature code is grouped by capability:

- `components/` — presentation components, grouped into a folder when a component has colocated logic, styles, tests, or supporting files.
- `client/` — typed browser API methods, TanStack Query keys, query hooks, and mutation hooks.
- `server/` — server-only queries, service orchestration, Server Actions, and view-model assembly.
- `hooks/` — feature-level client hooks reused by multiple components in the same feature.
- `types/` — feature-owned types and view-model contracts.
- `utils/` — pure, framework-independent helpers owned by the feature.

### Component and hook convention

Interactive Client Components with meaningful local state or event orchestration should use a colocated custom hook. For example:

```text
components/
  pokemon-search/
    pokemon-search.tsx       # UI and accessibility markup
    use-pokemon-search.ts    # input state, debounce, URL synchronization
    index.ts                 # public feature export
```

The component owns presentation. Its hook owns the component's client-side state, derived values, and event handlers. Hooks must be named after the capability (`usePokemonSearch`, `useCustomPokemonForm`), not generic names such as `useComponent`.

Do not create a hook for every component mechanically. Stateless presentation components such as cards, badges, and stat bars do not need one. Next.js Server Components must remain hook-free; server data fetching and mapping belong in the `server/` layer, and the page should compose the resulting view model with a Server Component. Use Client Components only where browser interaction is required.

Data fetching and catalog composition remain server-side. A client hook must not call PokéAPI or access PostgreSQL directly.

## Request flow: official catalog

1. The static page frame renders search and catalog Client Components inside Suspense boundaries.
2. The URL owns search (`q`) and pagination (`page`). The catalog normalizes parameters using the shared contract.
3. TanStack Query reads the query key and calls the typed browser API layer on a cache miss or when a refetch is needed.
4. The versioned Route Handler validates parameters with Zod and invokes the server catalog service, which combines the cached PokéAPI index and custom database records.
5. The handler returns the standard API envelope; the shared client validates the response and the UI renders the cards.
6. Debounced search uses the native History API to replace URL state and reset the page; pagination pushes a history entry. Changing these parameters updates the React Query key without server-prefetch hydration.

The catalog list content is CSR; resource detail pages remain SSR. The browser never accesses PokéAPI JSON or PostgreSQL directly. Images can use their official remote URLs. This architecture favors a consistent client API pattern for interactive catalogs at the cost of list content in initial HTML.

The Pokémon and berry endpoints do not expose a native custom-create endpoint. Custom entries are stored in PostgreSQL and merged into the catalog at read time.

## Request flow: custom create

1. A Client Component converts native form values into a typed request object.
2. TanStack Query `useMutation` invokes the feature's Server Action.
3. The action validates the request with the shared Zod schema and checks for official-name collisions.
4. The action calls the appropriate repository; the repository executes parameterized SQL and returns a typed record.
5. The action returns the standard success/error envelope and revalidates the affected library route.
6. On success, the mutation invalidates the corresponding catalog query-key family.

The Server Action is the application boundary. The repository is not exposed to the browser.

## Microfrontend routing

- `/` is served by the shell.
- `/pokemon` and `/pokemon/*` are served by the Pokémon zone.
- `/berries` and `/berries/*` are served by the Berries zone.
- `/pokemon-static/*` and `/berries-static/*` isolate each zone's Next.js static assets.
- Cross-zone navigation uses ordinary anchors, as recommended by the Next.js Multi-Zones guide. In-zone navigation uses Next.js `Link`.
- Each zone explicitly allows the browser-facing `APP_ORIGIN` for Server Actions.

Cross-zone navigation performs a full document navigation. Keep frequently co-visited pages in the same zone.

## Caching policy

| Data | Strategy | Reason |
|---|---|---|
| Pokémon index | Next.js server fetch cache, 24h | Large, slowly changing public index |
| Berry index | Next.js server fetch cache, 24h | Small, slowly changing public index |
| Pokémon detail | Per-resource cache, 24h | Stable reference data |
| Berry and item detail | Per-resource cache, 24h | Stable reference data |
| Browser catalog query | TanStack Query, 5m stale time | Reuse previously fetched data and avoid repeated browser requests |
| Browser detail query (optional hook) | TanStack Query, 30m stale time | Available if a future client consumer needs it; current detail routes use SSR |
| Custom records | Direct database read | User-created data must reflect recent writes |

If catalog traffic grows, introduce a measured caching layer for custom records with tag-based invalidation. Do not add caching complexity without metrics.

## Data ownership and consistency

- PokéAPI is the source of truth for official data.
- PostgreSQL is the source of truth for custom data.
- Official records are never copied into the custom tables.
- Custom records use UUID-based slugs to avoid collisions with official names.
- A unique case-insensitive name index prevents duplicate custom names within each collection.

## Reliability and failure behavior

- External API responses are validated at runtime. Unexpected response shapes raise a typed `PokeApiError`.
- Detail routes render not-found for missing records.
- Route-level error boundaries provide a retry path for upstream/database failures.
- The current catalog requires PostgreSQL because custom entries are merged into the result. Start the database before using the library routes.
- Versioned Route Handlers return the shared `ApiResponse<T>` envelope. `requestApi` validates both the envelope and the endpoint-specific Zod response schema.

## Scalability boundaries

The current solution is appropriate for a small-to-medium catalog and a team learning independent Next.js zones. If the product grows, consider:

- A dedicated backend/API service if multiple non-Next clients need the same write operations.
- Authentication and authorization before enabling public writes.
- Database ownership columns and row-level security for multi-tenant use.
- A CDN/reverse proxy with health checks and weighted deployment routing.
- OpenTelemetry traces, structured logs, error reporting, and metrics.
- A dedicated search service only after PostgreSQL/in-memory search is measured to be insufficient.


## API and state management

See [API and State Management Standard](./api-and-state-management.md) for request/response contracts, query keys, caching, and state ownership.
