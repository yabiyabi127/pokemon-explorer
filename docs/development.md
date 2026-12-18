# Development guide

## Local setup

1. Install Node.js 24.22.3, pnpm 12.21.0, and Docker Desktop.
2. Run `corepack enable` and `corepack prepare pnpm@12.21.0 --activate`.
3. Run `pnpm install` from the repository root. This creates `pnpm-lock.yaml` on the first install; commit it so CI can use reproducible frozen installs.
4. Copy `.env.example` to `.env`.
5. Run `pnpm db:up` and `pnpm db:migrate`.
6. Run `pnpm dev`.

## First Git repository setup

This scaffold does not assume a Git hosting provider or remote URL. After reviewing the generated files and creating the lockfile with `pnpm install`, initialize the repository and connect the team's remote:

```bash
git init -b main
git add .
git commit -m "chore: bootstrap Pokemon Explorer monorepo"
git remote add origin <your-repository-url>
git push -u origin main
```

Protect `main` in the hosting provider and require the CI workflow plus at least one review before merging pull requests.

## Workspace conventions

- `apps/` contains deployable applications.
- `packages/` contains reusable libraries.
- `docs/decisions/` contains architecture decision records.
- Each package declares its own direct dependencies. Do not rely on accidental root hoisting.
- Use `workspace:*` for internal dependencies.
- Use TypeScript strict mode. Avoid `any`; use `unknown` and narrow it.
- Prefer named exports for shared code.
- Keep API and database modules server-only.
- Keep UI primitives generic. Put product-specific components in their owning app.

## Naming

- React component identifiers: `PascalCase` (for example, `PokemonSearch`).
- Source filenames and directories: `kebab-case` (for example, `pokemon-search.tsx`).
- Custom hook identifiers and filenames: `usePokemonSearch` in `use-pokemon-search.ts`.
- Server actions: `verb-noun.action.ts`.
- Repositories: `noun.repository.ts`.
- Schemas: `noun.schema.ts`.
- Tests: `*.test.ts` or `*.spec.ts`.

## Component and hook responsibilities

- Keep JSX, semantic markup, styling, and accessibility in the component.
- Move non-trivial component state, derived UI state, and event orchestration into a colocated custom hook.
- Name hooks after the feature or behavior; do not use generic names such as `useComponent`.
- Do not add hooks to static/presentational components just to satisfy a folder convention.
- Next.js Server Components and `page.tsx` files remain hook-free. Fetch data on the server and pass serializable view models to presentation components.
- Client hooks must not fetch PokéAPI data directly or access the database. Use server queries for reads and Server Actions for mutations.

## Branches and commits

Recommended branches:

- `feat/pokemon-search`
- `fix/berry-detail-effects`
- `chore/upgrade-next`
- `docs/deployment-guide`

Use Conventional Commit-style messages, for example:

- `feat(pokemon): add custom pokemon form`
- `fix(berries): handle missing item effect`
- `test(domain): cover pagination boundaries`
- `docs(architecture): document zone routing`

## Pull request checklist

- [ ] Scope and user impact are described.
- [ ] Tests are added or updated.
- [ ] `pnpm lint` passes.
- [ ] `pnpm typecheck` passes.
- [ ] `pnpm test` passes.
- [ ] `pnpm build` passes.
- [ ] Environment variables and migrations are documented.
- [ ] No secrets, generated files, or unrelated formatting changes are included.
- [ ] Architecture changes include an ADR.

## Adding a new feature

1. Confirm which app owns the route and behavior.
2. Add or update the contract in `packages/contracts` if data crosses a boundary.
3. Add domain logic to `packages/domain` only if it is framework-independent and reusable.
4. Add external API logic to `packages/pokeapi` or persistence logic to `packages/database`.
5. Compose the data in the owning app's `server/` layer.
6. Add presentation components under the owning feature.
7. Add tests at the lowest practical layer.
8. Update the relevant docs.

## Database changes

- Never edit an already-applied migration.
- Add a new, sequentially named migration file.
- Keep migrations backward-compatible when possible.
- Test both a clean database and an existing database upgrade.
- Document destructive operations; `pnpm db:reset` deletes the local Docker volume.
