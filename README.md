# Pokémon Explorer
<img width="1920" height="990" alt="{3CADF0D3-50A2-4CBC-958C-6E69E2CB1312}" src="https://github.com/user-attachments/assets/9da06fb7-7459-4657-a122-26b748bb6103" />
<img width="1919" height="987" alt="{744D6568-86D3-497D-B81B-89599CF3BA82}" src="https://github.com/user-attachments/assets/e03bc3f4-a022-4f05-a830-5eabc1c3b330" />




A micro-frontend application built with Next.js, Turborepo, pnpm Workspaces, TypeScript, React Query, and PostgreSQL. Explore official Pokémon and Berries from PokéAPI and create custom catalog entries stored in PostgreSQL.

## Prerequisites

- Git
- Node.js 24 (documented development version: 24.22.3)
- pnpm 12.21.0
- Docker Desktop with Docker Compose and a running Docker engine
- Internet access to PokéAPI

Verify your environment:

```bash
node --version
pnpm --version
docker version
docker compose version
```

If pnpm is not installed, install the version specified in the root `package.json`. Where Corepack is available, run `corepack enable`.

## Installation

Run all commands from the repository root.

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/pokemon-explorer.git
cd pokemon-explorer
```

Replace `YOUR_USERNAME` with the repository owner's GitHub username.

### 2. Install dependencies

```bash
pnpm install --frozen-lockfile
```

This installs dependencies for all applications and shared workspace packages.

### 3. Configure environment variables

Windows PowerShell:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

macOS/Linux (for a fresh installation):

```bash
cp .env.example .env
```

Review the environment configuration:

```dotenv
APP_ORIGIN=http://localhost:3000
POKEMON_ZONE_URL=http://localhost:3001
BERRIES_ZONE_URL=http://localhost:3002
POKEAPI_BASE_URL=https://pokeapi.co/api/v2
DATABASE_URL=postgresql://pokemon_explorer:pokemon_explorer@localhost:5433/pokemon_explorer
DB_POOL_MAX=10
```

The database URL above uses the documented local Docker mapping of host port 5433 to container port 5432. Check the actual Compose configuration and adjust if necessary. These credentials are local development defaults only.

If the Next.js applications do not inherit the root environment, copy the relevant variables into `apps/pokemon/.env.local`, `apps/berries/.env.local`, and `apps/shell/.env.local` as needed. Both catalog applications and the migration script must use the same database URL. Never commit real environment files or expose database credentials through `NEXT_PUBLIC_` variables.

### 4. Start PostgreSQL

Start Docker Desktop and wait until the engine is ready.

```bash
pnpm db:up
docker compose ps
docker compose port postgres 5432
```

Docker Compose provisions PostgreSQL using `docker-compose.yml`. Confirm that the mapped host port matches `DATABASE_URL` and wait for PostgreSQL to accept connections.

### 5. Run database migrations

```bash
pnpm db:migrate
```

The migration script applies the committed SQL migrations to create the custom catalog tables. Previously applied migrations are tracked and skipped. No manual table creation in pgAdmin is required.

### 6. Start the applications

```bash
pnpm dev
```

Open **http://localhost:3000** in your browser.

| Application | URL |
| --- | --- |
| Shell | http://localhost:3000 |
| Pokémon zone | http://localhost:3001 |
| Berries zone | http://localhost:3002 |
| Pokémon catalog through Shell | http://localhost:3000/pokemon |
| Berries catalog through Shell | http://localhost:3000/berries |

All three applications must be running for the complete experience. Docker Compose provisions the database; `pnpm dev` starts the applications.

## Database and data sources

| Source | Responsibility |
| --- | --- |
| PokéAPI | Official Pokémon and Berries data |
| PostgreSQL | Custom Pokémon and Berries created by users |

A fresh clone does not include existing custom records from another developer's database. Migrations create the schema, not a copy of existing user data. Create custom entries using the application UI. No seed command is documented in the current project.

Database data persists in the local Docker volume across normal stops and restarts. Do not remove the volume unless you intend to delete the local data.

## Project structure

```text
pokemon-explorer/
├── apps/
│   ├── shell/
│   ├── pokemon/
│   └── berries/
├── packages/
│   ├── api-client/
│   ├── contracts/
│   ├── database/
│   ├── domain/
│   ├── pokeapi/
│   └── ui/
├── scripts/
├── docker-compose.yml
├── .env.example
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
└── turbo.json
```

The shell routes requests to the corresponding Next.js zone. Catalog services combine official data from PokéAPI with custom data from the server-only database package. Browser reads use BFF endpoints and React Query; create operations use Server Actions.

## Available commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start all applications |
| `pnpm dev:shell` | Start Shell only |
| `pnpm dev:pokemon` | Start Pokémon only |
| `pnpm dev:berries` | Start Berries only |
| `pnpm db:up` | Start PostgreSQL |
| `pnpm db:migrate` | Apply database migrations |
| `pnpm db:down` | Stop PostgreSQL without deleting its volume |
| `pnpm db:reset` | Recreate and migrate the database (deletes local data) |
| `pnpm build` | Build the workspace |
| `pnpm lint` | Run lint checks |
| `pnpm typecheck` | Run TypeScript checks |
| `pnpm test` | Run unit tests |
| `pnpm test:e2e` | Run end-to-end tests |

## Running without Docker (alternative)

Docker is optional if you provide a compatible PostgreSQL instance locally or through a cloud provider. Create a database and a user with the permissions required to run migrations, configure `DATABASE_URL` in the migration and application environments, then run `pnpm db:migrate` and `pnpm dev`. Follow the provider's TLS requirements. This alternative has not been verified against a live database in this documentation session.

## Troubleshooting

### Docker engine is not running

Open Docker Desktop, wait for the engine, then run:

```bash
docker info
pnpm db:up
```

### Database connection refused or migration failed

```bash
docker compose ps
docker compose logs postgres
docker compose port postgres 5432
```

Check that PostgreSQL is ready, the database URL uses the correct port and credentials, and the application environments match the migration environment.

### Catalog returns HTTP 502

Check PostgreSQL connectivity, migration status, application logs, and internet access to PokéAPI. A successful PokéAPI response alone does not prove that PostgreSQL is available.

### Shell cannot open Pokémon or Berries

Confirm that all three applications are running and the zone URLs point to the correct ports.

## Stop the project

Press `Ctrl+C` in the application terminal, then run:

```bash
pnpm db:down
```

This preserves local database records. Avoid `pnpm db:reset` unless you explicitly want to delete them.
