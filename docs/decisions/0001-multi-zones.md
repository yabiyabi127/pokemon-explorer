# ADR 0001: Use Next.js Multi-Zones for microfrontends

- **Status:** Accepted
- **Date:** 2026-12-16
- **Decision owners:** Project maintainers

## Context

The product brief explicitly requires a microfrontend architecture and specifies Next.js as the frontend framework. Pokémon Library and Berries Library are separate product capabilities with distinct route groups and data concerns.

## Decision

Use three Next.js applications in one pnpm/Turborepo monorepo:

- Shell owns `/` and routes the other zones by path.
- Pokémon zone owns `/pokemon/*`.
- Berries zone owns `/berries/*`.

Shared UI, contracts, domain utilities, PokéAPI client, and database repositories are workspace packages. Each zone has an independent Next.js build and deployment target.

## Why

- Clear ownership boundaries for feature teams.
- Independent build and release cycles.
- Shared standards and code without forcing all features into one application bundle.
- Native Next.js server components, Server Actions, and route-level rendering remain available in each zone.

## Trade-offs

- Cross-zone navigation is a full page navigation, not a soft client-side transition.
- Shared package changes can affect multiple applications and require coordinated CI.
- The shell must route both application paths and each zone's asset prefix.
- Server Action origin allow-listing must be configured for the browser-facing domain.
- Independent deployability requires deployment automation and compatible shared package versions.

## Alternatives considered

### Single Next.js app with feature modules

Simpler operations and soft navigation, but it does not provide independent application deployment and is weaker as a microfrontend boundary.

### Runtime Module Federation

Would introduce runtime integration and compatibility concerns that are unnecessary for two route-separated Next.js capabilities.

### Separate repositories from day one

Provides stronger repository isolation, but increases coordination and shared-package publishing overhead for an early-stage product. The monorepo preserves a path to split repositories later.

## Consequences

Route paths must remain unique per zone. Cross-zone links use anchors. Shared packages should remain framework-agnostic unless there is a clear reason to couple them to Next.js.
