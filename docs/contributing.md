# Contributing

Thank you for contributing to Pokémon Explorer. This guide keeps the repository predictable for a distributed team.

## Before starting

- Read [Architecture](architecture.md) and the relevant feature docs.
- Search existing issues/PRs before opening duplicate work.
- Confirm the owning app or package before changing shared code.

## Development loop

```bash
pnpm install
pnpm db:up
pnpm db:migrate
pnpm dev
```

Make a focused change, add tests, then run:

```bash
pnpm format
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Code review expectations

Reviewers should check correctness, boundaries, accessibility, performance, test coverage, migration safety, and documentation. Prefer small PRs that can be reviewed independently.

## Shared package changes

A change to `ui`, `contracts`, `domain`, `pokeapi`, or `database` can affect more than one app. Check all consumers and run the full workspace validation commands before merging.

## Architecture changes

Create an ADR for changes to microfrontend boundaries, data ownership, caching strategy, persistence, or deployment topology. Include context, decision, alternatives, trade-offs, and consequences.
