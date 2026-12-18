# Testing strategy

## Current automated checks

- **Vitest unit tests** cover pure pagination and search utilities in `packages/domain`.
- TypeScript strict checking runs across all apps and packages.
- ESLint checks Next.js and TypeScript code.
- Prettier enforces consistent formatting.
- GitHub Actions runs lint, typecheck, unit tests, and production builds on pull requests and pushes.

## Test pyramid

1. **Unit tests:** domain utilities, schema validation, formatters, and pure business rules.
2. **Integration tests:** repository behavior against a disposable PostgreSQL instance; add these when repository behavior grows.
3. **Component tests:** interactive forms, search controls, keyboard behavior, and accessibility.
4. **End-to-end tests:** user journeys through the shell and both zones, including custom create flows.

## Running checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Test data principles

- Do not rely on live PokéAPI in unit tests.
- Mock external network boundaries in integration/component tests.
- Use a disposable database for repository integration tests.
- Avoid shared mutable fixtures; create unique records per test.
- Test validation boundaries, duplicate names, empty results, pagination edges, and upstream failures.
