# apps/api/CLAUDE.md

Backend-specific guidance. General architecture, commands and conventions are in the root `CLAUDE.md`; this file only adds what applies inside `apps/api`.

## Adding a feature module

Use `src/features/rooms/` as the reference implementation.

- `<name>.route.ts` exports `router`; mount it in `src/app.ts` with `app.use('/api', router)`. Middleware order: `requireAuth` → `requireRole(...)` → `validate(...)` → controller. Middleware that reads `req.body` (such as `checkCooldown`) must run after `validate`.
- `<name>.controller.ts`: type handlers as `Request<Params, unknown, Body>` / `Response<SomeDTO>` using types from `@repo/shared`. Build response DTOs field by field (`toRoomResponse`, `toRoomListItem`). Never spread a domain object into a response, because domain objects carry `password`, and `inviteCode` is shown to room owners only. Express 5 forwards rejected promises to the error handler, so controllers don't need `try/catch`. Use one only to redirect (OAuth, email verification).
- `<name>.service.ts` exports plain functions; controllers import it as `import * as xService`. Do access checks here.
- `<name>.repository.ts`: a class with one exported singleton instance (`RoomRepo`, `UserRepo`). Every method takes an optional `client?: PoolClient` and runs queries through `const executor = client ?? pg`.
- `<name>.types.ts`: `XRow` (snake_case, as returned by `pg`) and `XDomain` (camelCase). Add the mapper to `src/utils/mappers.ts`.
- Schemas used only by the API, such as query strings and bodies the web app never builds, may stay in `<name>.schemas.ts` (see `auth.schemas.ts`). Everything else goes in `@repo/shared`.

## SQL & transactions

- Transactions belong in the service: `const client = await pg.connect()`, `BEGIN` → pass `client` to each repo call → `COMMIT`; `ROLLBACK` in `catch` and rethrow; `client.release()` in `finally` (see `rooms.service.ts#createRoom`).
- Repositories translate Postgres errors into `AppError` by checking `err instanceof DatabaseError`: `23505` (unique) → a 409 code, `23503` (FK) → `*_NOT_FOUND`. Check `err.constraint` when more than one FK can fail. Rethrow anything else.
- A failed statement aborts the whole transaction. When a conflict should be retried inside a transaction, use `ON CONFLICT ... DO NOTHING` and handle the empty result instead of catching `23505` (see the invite-code retry in `RoomRepo.create`).
- Select `DATE` columns as `col::text AS col` so they reach the client as `YYYY-MM-DD` strings. Otherwise `pg` turns them into JS `Date` objects shifted by the timezone. Define shared column lists as constants (`ROOM_COLUMNS`).
- Always use parameterized queries (`$1`, `$2`, …); pass arrays as `$1::uuid[]` with `unnest`.
- When adding tables, keep the schema description in `docs/database.md` up to date and extend `scripts/seed.ts`. The seed must stay idempotent and use dates relative to the current day.

## Errors & access

- Calling `new AppError('VALIDATION_ERROR', …)` returns **422** (from `ERROR_STATUS_MAP`), while Zod failures return **400**. Do input validation through `validate()` where you can; when you throw it by hand and need 400, pass the status explicitly (third `AppError` argument).
- Don't reveal whether a resource exists to users who can't access it: a non-member asking for a room gets `ROOM_NOT_FOUND`, not `FORBIDDEN`. Return `FORBIDDEN` only after confirming that the resource exists and that the caller's role or ownership is wrong.
- Every response from a rate limiter or cooldown uses the standard `{ errorCode, message }` body (`REQUEST_LIMIT` / `COOLDOWN`).

## Redis & secrets

- `src/lib/redis.ts` connects with a top-level `await`, so any import chain that reaches it opens a Redis connection, including in tests.
- Key layout: `refreshToken:<hash>` → userId, `refreshToken:user:<userId>` (set of hashes), `verificationToken:<hash>:<subject>` and `verificationToken:user:<userId>:<subject>`, `cooldown:<email>:<subject>`, `rl:{global,auth,strict}:…`. Give new rate limiters a `RedisStore` with an `rl:` prefix so `clearThrottling()` resets them in tests.
- Store tokens in Redis only as `hashString()` (SHA-256), never raw. Passwords are `bcrypt(sha256(password))`, so any code that seeds users must hash the same way (`seedUser` does).
- To send email, call `emailQueue.add('<job-name>', data)`. A new job name also needs a `case` in `jobs/workers/email.worker.ts`; unknown names throw.
- Env vars read by the API: `PORT`, `NODE_ENV` (`dev` enables Swagger, `production` sets `secure` cookies), `DATABASE_URL`, `REDIS_URL`, `SECRET_KEY` (signs access and refresh JWTs), `FRONTEND_URL`, `BACKEND_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `SMTP_USER`, `SMTP_PASS`.
- Swagger loads `docs/api/openapi.yaml` relative to `process.cwd()`, so start the dev server from `apps/api`.

## Writing tests

- Put tests in `src/features/<name>/tests/<action>.test.ts`, one file per endpoint. Group cases with `describe` blocks: `happy path`, `authentication & authorization`, `validation`, `not found`, `conflicts`.
- Standard setup in each file:
  - `vi.mock('../../../lib/transporter.ts', …)`. Mock paths use the **`.ts`** extension, unlike imports.
  - `beforeEach`: `clearThrottling()`, `clearRefreshTokens()`, `TRUNCATE TABLE users CASCADE`.
  - `afterAll`: the same cleanup, then `await pg.end()`.
- Authenticate with `loginAs(user)` and send `.set('Cookie', \`accessToken=${token}\`)`. For edge cases, mint tokens directly with `jwt.sign(payload, process.env.SECRET_KEY!, …)`: expired, wrong secret, or pointing at a user who no longer exists.
- After error responses, also check the database (row counts, member lists) to prove that nothing was written or that the transaction rolled back.
- Check error bodies with `toEqual({ errorCode, message: expect.any(String) })` or by checking `body.errorCode`. If a test triggers a 500 on purpose, silence `console.error` with `vi.spyOn`.
- `tsconfig.json` excludes `**/*.test.ts`, so `pnpm typecheck` does **not** check test files. Type errors in tests only show up in the editor or under Vitest.
