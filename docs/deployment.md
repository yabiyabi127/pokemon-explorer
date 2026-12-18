# Deployment guide

## Deployment topology

Deploy the three Next.js applications as separate Node.js services or platform projects. Put a reverse proxy/CDN in front of the shell and expose one browser-facing domain.

| Service | Internal origin example | Public path |
|---|---|---|
| Shell | `http://shell:3000` | `/` |
| Pokémon zone | `http://pokemon-zone:3001` | `/pokemon/*` |
| Berries zone | `http://berries-zone:3002` | `/berries/*` |
| PostgreSQL | Managed PostgreSQL endpoint | Private network only |

The shell uses rewrites to proxy `/pokemon/*`, `/berries/*`, `/pokemon-static/*`, and `/berries-static/*` to their corresponding zone origins.

## Required environment

Set these values in each deployment environment:

- `APP_ORIGIN=https://explorer.example.com` — same public browser-facing origin for both zones.
- `POKEMON_ZONE_URL=https://pokemon-zone.internal.example.com` — shell only.
- `BERRIES_ZONE_URL=https://berries-zone.internal.example.com` — shell only.
- `DATABASE_URL=...` — Pokémon and berries zones.
- `POKEAPI_BASE_URL=https://pokeapi.co/api/v2` — Pokémon and berries zones.
- `DB_POOL_MAX` — size the pool for the runtime and database connection limit.

Do not expose `DATABASE_URL` or internal service URLs as client-side environment variables.

## Build and run

From the monorepo root:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Deploy each app's build artifact using the hosting platform's Next.js support. Each app has its own `package.json` and port. Configure the platform start command to `pnpm start` in that app's working directory.

## Release order

1. Apply backward-compatible database migrations.
2. Deploy shared package changes with the affected zones.
3. Deploy Pokémon and Berries zones.
4. Deploy the shell with the correct zone origins.
5. Run smoke tests through the public domain.

Because zones can be released independently, use backward-compatible contracts and avoid changing shared behavior without coordinating the consuming zones.

## Health checks and operations

Before production, add:

- `/healthz` route handlers for application and dependency health.
- Deployment rollback and blue/green strategy.
- Database backups and a tested restore procedure.
- Structured logs and request correlation IDs.
- Error monitoring and OpenTelemetry traces.
- Uptime and latency alerts.
- CDN cache policy for static assets.

## Server Actions and proxy configuration

The zone apps allow the public `APP_ORIGIN` in `experimental.serverActions.allowedOrigins`. If the reverse proxy changes host/origin headers, configure it to preserve the browser-facing origin and test Server Action POST requests through the public domain.
