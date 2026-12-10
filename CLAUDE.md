# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Linguistix is a versatile language platform for teachers and students. It primarily simplifies teachers' workflows by combining all necessary tools (meetings, homeworks, lessons, rooms) in one place. Read `docs/about.md` and `docs/mvp.md` before designing new features or database schemas to verify product scope.

## Monorepo

pnpm workspace with three packages:

- `apps/api`: Express 5 + TypeScript (ESM, `nodenext`) backend on PostgreSQL 18 and Redis. Raw SQL via `pg`, no ORM.
- `apps/web`: Next.js 16 / React 19 frontend with shadcn/ui on Tailwind v4.
- `packages/shared` (`@repo/shared`): Zod schemas, DTO types and the `ErrorCode` union, consumed by the API straight from `src/` (no build needed in dev).

Env files:

- API and docker compose: `.env` and `.env.test` in the **repo root** (template: `.env.example`); API scripts load them via `../../.env`.
- Web: `apps/web/.env.local` (template: `apps/web/.env.example`), loaded by Next.js from its own folder. Only `NEXT_PUBLIC_*` variables go there; they are inlined into the browser bundle, so never put secrets in it.

## Commands

From the repo root:

```bash
pnpm install
docker compose up -d postgres_db redis   # Postgres 18 + Redis (init-test-db.sh creates linguistix_test on first start)
pnpm typecheck                           # all workspaces (also run by the pre-push hook)
pnpm test                                # = pnpm --filter api test
```

From `apps/api`:

```bash
pnpm dev                         # tsx + nodemon, root .env; also starts the BullMQ email worker
pnpm migrate:dev up              # apply migrations to dev DB
pnpm seed:dev                    # scripts/seed.ts
pnpm lint / pnpm lint:fix
pnpm test --run                  # migrates the test DB, then vitest --no-file-parallelism (watch mode without --run)
pnpm test --run src/features/auth/tests/login.test.ts   # single file
pnpm test --run -t "test name"                          # single test by name
```

From `apps/web`: `pnpm dev`, `pnpm build`, `pnpm lint`; add shadcn components with `pnpm dlx shadcn@latest add <component>`. The web dev server runs on port 8557 (the API uses 3000).

## API architecture

- Feature modules in `src/features/<name>/` follow **route → controller → service → repository**. Routes wire middlewares (`requireAuth`, `requireRole('teacher')`, `validate({ body, query, params })`, rate limiters); controllers handle req/res and cookies; services hold business logic; repositories hold SQL. `utils/mappers.ts` converts snake_case rows to camelCase domain objects.
- Request schemas come from `@repo/shared` so the frontend can reuse them. `validate()` replaces `req.body`/`req.params` with parsed values; parsed query goes to `req.validatedQuery` (see `types/express.d.ts`).
- Errors: throw `new AppError(errorCode, message)`; status comes from `ERROR_STATUS_MAP` in `src/errors/AppError.ts`. Adding a new error code means updating the `ErrorCode` type in `@repo/shared` **and** that map. The global handler in `middlewares/errors.ts` turns everything into `{ errorCode, message }` (ZodError → 400 `VALIDATION_ERROR`).
- Auth: JWT access/refresh tokens in `HttpOnly` cookies; `requireAuth` reads `accessToken` and sets `req.user = { id, email, role }`. Google OAuth and email verification endpoints redirect to `FRONTEND_URL` with an `error` query param instead of returning JSON.
- Redis holds refresh tokens, verification tokens, rate-limit counters (`rl:*`), email cooldowns (`cooldown:*`) and the BullMQ `email-queue`. Emails are sent by the worker (`jobs/workers/email.worker.ts`), never inline in the request.
- `apps/api/docs/api/openapi.yaml` is the API contract (Swagger UI at `/api/docs` when `NODE_ENV=dev`); `apps/api/docs/database.md` documents the schema. Keep both in sync with route/schema changes.

### Database & migrations

- The whole schema is in a single migration, `apps/api/migrations/1791052707599_init.ts`. There is no production yet: **change that init migration instead of adding new migration files**.
- Primary keys use Postgres 18's built-in `uuidv7()`.

### Tests

- Integration tests only: Supertest against the real Express `app`, real Postgres and Redis from `.env.test`. Google token exchange, the email queue and the SMTP transporter are mocked with `vi.mock`.
- Tests `TRUNCATE TABLE users CASCADE` and delete Redis `rl:*` / `cooldown:*` keys, so `.env.test` must never point at the dev database. Files run sequentially (`--no-file-parallelism`).
- Shared helpers live in `src/features/auth/tests/utils/` (`loginAs`, `getCookie`, `clearThrottling`, `randomIp` for dodging IP rate limits, seeds, expects).

## Web architecture

- `apps/web/AGENTS.md`: this Next.js version has breaking changes vs. training data. Read the relevant guide in `apps/web/node_modules/next/dist/docs/` before writing Next.js code.
- App Router; auth pages live in the `app/(auth)` route group with shared field components (`email-field.tsx`, `password-field.tsx`) next to them. shadcn primitives are in `components/ui/`.
- Design tokens are defined in `app/globals.css` and documented in `apps/web/DESIGN.md` (single cobalt accent, custom type scale classes like `text-label-lg`, `text-body-md`, `text-headline-md`). Follow DESIGN.md when building UI.

## Conventions

- Conventional Commits enforced by commitlint (`feat`, `fix`, `refactor`, `test`/`tests`, `docs`, `chore`, …).
- Pre-commit runs lint-staged: Prettier everywhere, plus `eslint --fix --max-warnings=0` for API TS/JS files. Prettier: single quotes, 100-char lines, trailing commas.
- API imports use `.js` extensions on relative paths (`nodenext`), and `import type` for type-only imports (`verbatimModuleSyntax`). TS config is strict with `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`.

## Pull Request Formatting

When asked to open a Pull Request (via `gh pr create`), use the following format:

- **Title:** Conventional Commits format — `<type>(<scope>): <imperative summary>`
  - Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`
  - Scopes: `api`, `web`, `shared`, `repo`
  - Example: `feat(web): implement login and registration pages`

- **Body:** Keep it concise, technical, and focused on intent rather than a line-by-line diff recap:
  ```markdown
  ## Summary

  - <1-3 bullets explaining what this PR accomplishes and why>

  ## Key Changes

  - <High-level (e.g., API, DB) UI, architectural area by grouped implementation notes or>

  ## Verification

  - [ ] <Tests flows manual or run user verified>
  ```
