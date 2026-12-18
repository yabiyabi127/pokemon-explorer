# API and State Management Standard

This document defines the API contract and client data-state conventions for Pokémon Explorer.

## 1. State ownership

| State category | Standard | Examples |
| --- | --- | --- |
| Server state | TanStack Query v5 | Pokémon/Berry catalog data, mutations, cache and refetch |
| Local UI state | React `useState` / `useReducer` | Open dialog, selected tab, temporary input value |
| URL/navigation state | Next.js App Router | Search query (`q`) and pagination (`page`) |
| Form submission | TanStack Query `useMutation` + Next.js Server Action | Create custom Pokémon and Berry |
| Catalog rendering | Static page frame + TanStack Query CSR | Data fetched by browser after the client mounts |
| Detail rendering | React Server Components (SSR) | Server loads resource and renders detail UI |

Do not introduce Zustand or Redux for the current requirements. Add a global client store only when there is genuine cross-page client-only state that cannot reasonably live in the URL or server state.

## 2. Request and response contract

Every JSON endpoint returns one of these envelopes:

```ts
export type ApiResponse<T> =
  | { success: true; data: T; meta?: { requestId: string } }
  | {
      success: false;
      error: { code: string; message: string; details?: unknown };
      meta?: { requestId: string };
    };
```

List requests use typed parameters:

```ts
export interface PokemonListRequest {
  q: string;
  page: number;
}

export interface BerryListRequest {
  q: string;
  page: number;
}

export type CreateCustomPokemonRequest = CreateCustomPokemonInput;
export type CreateCustomBerryRequest = CreateCustomBerryInput;
```

The Zod schemas in `packages/contracts` are the runtime source of truth. TypeScript types are inferred from those schemas. The `requestApi` helper validates both the envelope and the endpoint data before returning it.

## 3. Endpoints

| Method | Endpoint | Request | Success data |
| --- | --- | --- | --- |
| GET | `/pokemon/api/v1/pokemon?q=&page=1` | `PokemonListRequest` | `PokemonListResponse` |
| GET | `/pokemon/api/v1/pokemon/:slug` | Path param `slug` | `PokemonDetailResponse` |
| GET | `/berries/api/v1/berries?q=&page=1` | `BerryListRequest` | `BerryListResponse` |
| GET | `/berries/api/v1/berries/:slug` | Path param `slug` | `BerryDetailResponse` |

The Shell rewrites `/pokemon/*` and `/berries/*` to their respective Next.js zones. Browser requests therefore use the same public prefixes.

Create operations remain Next.js Server Actions (rather than adding a second POST implementation):

- `createCustomPokemonAction(CreateCustomPokemonRequest): Promise<ApiResponse<CreateCustomPokemonResponse>>`
- `createCustomBerryAction(CreateCustomBerryRequest): Promise<ApiResponse<CreateCustomBerryResponse>>`

Both actions validate input with Zod, write through the database repository, return the standard envelope, and revalidate their catalog path.

## 4. Query keys and caching

- Pokémon keys live in `features/pokemon/client/pokemon.keys.ts`.
- Berry keys live in `features/berries/client/berry.keys.ts`.
- List query keys include normalized search text and page number.
- Catalog stale time: 5 minutes.
- Detail query hooks retain a 30-minute stale time for future client consumers; current detail pages use SSR.
- Successful create mutations invalidate the corresponding list key family.
- Browser fetches use `cache: "no-store"`; TanStack Query owns browser-side caching. PokéAPI's server-side fetch cache remains separate and is configured in `packages/pokeapi`.

## 5. Rendering and URL state

- The shell homepage and each catalog page frame can be statically rendered. Catalog data itself is client-rendered, inside a Suspense boundary with a loading skeleton; there is no initial server prefetch or QueryClient hydration.
- Each catalog reads `q` and `page` through `useSearchParams`, normalized by `readCatalogListRequest` in shared contracts before making a typed request.
- A 350 ms search debounce updates the current URL using `history.replaceState` and resets the page. Pagination uses `history.pushState`; Back/Forward restores the URL and corresponding query key. Both native history operations integrate with Next.js navigation without issuing a catalog Server Component fetch.
- New searches show a loading state until their results arrive; moving between pages of the same search may retain previous cards. Pagination is disabled while displaying placeholder data.
- Duplicate requests for a fresh query key are avoided by TanStack Query, independent of the server-side PokéAPI cache.
- Detail pages continue to use SSR and can read server services directly.
- Successful custom mutations invalidate the affected list cache and revalidate the path. The feature's Server Action lives in `server/`; its client mutation hook lives in `client/`.
- Trade-off: list entries are no longer included in the initial HTML; public list SEO and initial content without JavaScript are reduced, while detail SSR remains.

Browser read flow: catalog UI → feature query hook → typed API service → shared `requestApi` → Next.js Route Handler → server catalog → PokéAPI / DB.

## 6. Adding a new endpoint

1. Add request and response Zod schemas to `packages/contracts` and export their inferred types.
2. Implement the server-side Route Handler or Server Action. Validate input before accessing data sources.
3. Return `createApiSuccess` or `createApiFailure`; include a request ID.
4. Add a typed API method using `requestApi`.
5. Add a stable query-key factory and a hook using `useQuery` or `useMutation`.
6. Invalidate only the affected query-key family after a successful mutation.
7. Add contract and API-client tests.

Never use `any` for request/response payloads. Do not put database credentials or server-only repository code in client components.
