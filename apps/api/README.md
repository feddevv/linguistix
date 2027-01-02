# linguistix API

Backend HTTP API for linguistix. It is an Express 5 app written in TypeScript and backed by PostgreSQL and Redis.

## Stack

| Area          | Tools                                                                              |
| ------------- | ---------------------------------------------------------------------------------- |
| Runtime       | Node.js (ESM, `"type": "module"`), TypeScript (strict, `nodenext`)                 |
| HTTP          | Express 5, `cookie-parser`, `cors`                                                 |
| Database      | PostgreSQL 18 via `pg` (connection pool, raw SQL, no ORM)                          |
| Migrations    | `node-pg-migrate`                                                                  |
| Redis         | `redis` (node-redis): refresh and one-time tokens, rate limits, cooldowns and jobs |
| Rate limiting | `express-rate-limit` + `rate-limit-redis`                                          |
| Job queue     | BullMQ (verification and password reset), sent with `nodemailer` over SMTP         |
| Validation    | Zod 4; schemas and DTOs are shared from `@repo/shared` (`packages/shared`)         |
| Auth          | JWTs in `HttpOnly` cookies (`jsonwebtoken`), `bcrypt` passwords, Google OAuth 2.0  |
| API docs      | OpenAPI 3 (`docs/api/openapi.yaml`) served with `swagger-ui-express`               |
| Testing       | Vitest + Supertest against a real test database and Redis                          |
| Dev tooling   | `tsx`, `nodemon`, `dotenv-cli`, ESLint (typescript-eslint), Prettier               |

> PostgreSQL **18+** is required, because the schema uses the built-in `uuidv7()` function for primary keys.

## Project structure

```
apps/api
├── docs/
│   ├── api/openapi.yaml        # OpenAPI spec (served at /api/docs in dev)
│   └── database.md             # database schema
├── migrations/                 # node-pg-migrate migrations
├── scripts/seed.ts             # sample development data
├── Dockerfile
└── src
    ├── server.ts               # entry point: starts the HTTP server and the email worker
    ├── app.ts                  # Express app: middlewares, global rate limit, Swagger UI, routers, error handler
    ├── features/
    │   ├── auth/               # auth feature module
    │   │   ├── auth.route.ts       # routes, request validation, auth rate limits, email cooldown
    │   │   ├── auth.limiters.ts    # per-IP and per-route limits
    │   │   ├── auth.controller.ts  # HTTP layer (req/res → service), cookies, redirects
    │   │   ├── auth.service.ts     # business logic (sessions, Google sign-in, email verification)
    │   │   ├── auth.repository.ts  # Redis storage for refresh and one-time tokens
    │   │   ├── auth.schemas.ts     # Zod schemas for query strings and API-only bodies
    │   │   ├── auth.types.ts       # DB row / domain types
    │   │   ├── google.service.ts   # Google token exchange
    │   │   ├── utils/              # cookies, hashing and cooldown keys
    │   │   └── tests/              # integration tests
    │   ├── rooms/              # list, view and create rooms, add members, integration tests
    │   └── user/               # user repository and types
    ├── jobs/
    │   ├── queues/email.queue.ts   # BullMQ queue for emails
    │   └── workers/email.worker.ts # worker that sends queued emails
    ├── lib/                    # shared clients: pg Pool, Redis client, SMTP transporter
    ├── shared/services/        # verification and password-reset email links
    ├── errors/AppError.ts      # error class carrying an ErrorCode and HTTP status
    ├── middlewares/
    │   ├── auth.ts             # access token and role checks
    │   ├── validator.ts        # validate({ body, query, params }) middleware
    │   └── errors.ts           # global error handler
    ├── types/express.d.ts      # adds req.validatedQuery and req.user
    └── utils/mappers.ts        # snake_case DB rows → camelCase domain objects
```

Auth and rooms use **route → controller → service → repository**. The user module provides a repository and types. All room routes require authentication. Creating rooms and adding members also require the teacher role.

### Errors

JSON errors include `{ "errorCode": ErrorCode, "message": string }`. `ErrorCode` is defined in `@repo/shared`.

- `AppError` is returned with its own status code (by default from `ERROR_STATUS_MAP`).
- `ZodError` becomes `400` `VALIDATION_ERROR`, with the message of the first failed rule.
- Malformed JSON becomes `400` and a body over 100 KB becomes `413`, both `VALIDATION_ERROR`.
- Anything else becomes `500` `SERVER_ERROR`.

A 429 response uses `REQUEST_LIMIT` or `COOLDOWN`. Cooldown responses include `retryAfter` in seconds. Google callback and email verification controllers redirect errors to the frontend with an `error` query parameter. Middleware can still return JSON before a controller runs.

### Rate limiting

The API trusts one proxy hop. The [global limiter](src/app.ts) allows 100 requests per minute per client IP (`rl:global:`). Authenticated `GET /api/me` requests use a separate quota of 100 requests per minute per verified user ID (`rl:global:me:`). The [auth limiters](src/features/auth/auth.limiters.ts) count each IP and endpoint separately after validation.

| Limit             | Routes under `/api/auth`                                                     | Redis prefix |
| ----------------- | ---------------------------------------------------------------------------- | ------------ |
| 10 per 15 minutes | `POST /register`, `POST /login`, `GET /google/callback`                      | `rl:auth:`   |
| 3 per 10 minutes  | `POST /resend-verification`, `POST /forgot-password`, `POST /reset-password` | `rl:strict:` |

Resend verification and forgot password each have a separate 60-second cooldown per email address, checked before the strict limiter. Registration starts the verification cooldown too. See [cooldown keys](src/features/auth/utils/cooldown.ts) and [route order](src/features/auth/auth.route.ts).

### Email

The API queues verification and password-reset emails in BullMQ's `email-queue`. The worker runs alongside the HTTP server and makes up to three attempts with exponential backoff. Mailtrap's sandbox captures messages. Verification links open the API and redirect to the web app. Reset links point to `FRONTEND_URL?token=…`. The web app has no reset form yet.

## Configuration

Use the [repository setup](../../README.md#getting-started) for installation, shared package compilation, Compose, migrations and startup. Run only PostgreSQL 18 and Redis in Docker for local development.

Copy [the root environment template](../../.env.example) to `.env` at the repository root. Configure these settings before starting services.

- Match `DATABASE_URL` to `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` and `DB_PORT`. Match `REDIS_URL` to the password in `REDIS_ARGS` and the published `REDIS_PORT` (default 6379).
- Set a private `SECRET_KEY` for signing access and refresh tokens. Production mode (`NODE_ENV=production`) enables secure cookies.
- Set `FRONTEND_URL=http://localhost:8557` for credentialed CORS and redirects. The API requires this setting at startup. Use `BACKEND_URL=http://localhost:3000` for verification links. If changing `PORT`, update the backend URL, Google callback and web configuration together.
- Configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_REDIRECT_URI` for Google sign-in. Use `SMTP_USER` and `SMTP_PASS` from the Mailtrap sandbox for email.
- Set `NODE_ENV=dev` to enable [Swagger UI](http://localhost:3000/api/docs). The server reads `docs/api/openapi.yaml` relative to its working directory. The workspace scripts run from `apps/api`.

## Scripts

Run these from `apps/api`. From the repository root, use `pnpm --filter api <script>`.

| Script              | What it does                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `pnpm dev`          | Runs `src/server.ts` with `tsx` and restarts on changes (`nodemon`). Loads env from root `.env`.   |
| `pnpm build`        | Builds `@repo/shared`, then compiles `src` to `dist` with `tsc`. Test files are excluded.          |
| `pnpm start`        | Runs the compiled server (`node dist/server.js`). Loads the root `.env` with dotenv.               |
| `pnpm test`         | Applies migrations to the test DB, then runs Vitest with root `.env.test`, one file at a time.     |
| `pnpm migrate`      | Raw `node-pg-migrate` CLI. Reads `DATABASE_URL` from the environment.                              |
| `pnpm migrate:dev`  | `node-pg-migrate` with root `.env`, e.g. `pnpm migrate:dev up` or `pnpm migrate:dev down`.         |
| `pnpm migrate:test` | `node-pg-migrate` with root `.env.test`.                                                           |
| `pnpm lint`         | Runs ESLint.                                                                                       |
| `pnpm lint:fix`     | Runs ESLint and auto-fixes problems.                                                               |
| `pnpm typecheck`    | Checks TypeScript without emitting files.                                                          |
| `pnpm seed:dev`     | Populates the development database with sample users, rooms, memberships, lessons and assignments. |

Create a migration with the following command, replacing `add-example-column` with a descriptive name.

```bash
pnpm migrate create add-example-column
```

## Testing

**Use dedicated test databases.** Integration tests truncate `users` with `CASCADE`. [Cleanup helpers](src/features/auth/tests/utils/utils.ts) delete Redis keys matching `rl:*`, `cooldown:*`, `refreshToken:*` and `verificationToken:*`. Sharing Redis with development can invalidate sessions and email links.

Create `.env.test` at the repository root. This example reserves Redis database 1 for tests while development uses database 0. Substitute your local passwords and ports. Check that exported shell variables do not override the test URLs.

```dotenv
DATABASE_URL=postgres://postgres:change-me@localhost:5432/linguistix_test
REDIS_URL=redis://:change-me@localhost:6379/1
SECRET_KEY=test-only-secret
FRONTEND_URL=http://localhost:8557
BACKEND_URL=http://localhost:3000
```

On first initialization of an empty PostgreSQL volume, [init-test-db.sh](../../init-test-db.sh) creates `linguistix_test`. If an older volume lacks that database, run this from the repository root.

```bash
docker compose exec postgres_db sh -c 'psql -U "$POSTGRES_USER" -d postgres -c "CREATE DATABASE linguistix_test"'
```

With both services running and `@repo/shared` built, run either command from `apps/api`.

```bash
pnpm test         # watch locally
pnpm test --run   # single run
```

Vitest runs one file at a time after migrations. Supertest exercises the Express app against real PostgreSQL and Redis databases. Tests mock external services such as Google token exchange and email delivery.

## API

The full contract is in [`docs/api/openapi.yaml`](./docs/api/openapi.yaml). You can also browse it in Swagger UI at `/api/docs` when `NODE_ENV=dev`. The database schema is described in [`docs/database.md`](./docs/database.md).
