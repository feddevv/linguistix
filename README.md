# linguistix

Linguistix is a workspace for private language tutors and students. The web app supports registration, login and email verification. The API also supports Google sign-in, password recovery and classroom management. Lesson scheduling, homework review and spaced repetition are product goals.

- [About the project](./docs/about.md)
- [MVP scope & features](./docs/mvp.md)

## Repository structure

This is a pnpm monorepo:

| Path              | Description                                   |
| ----------------- | --------------------------------------------- |
| `apps/api`        | Backend API — [README](./apps/api/README.md)  |
| `apps/web`        | Frontend app — [README](./apps/web/README.md) |
| `packages/shared` | Code shared between apps                      |
| `docs`            | Product documentation                         |

## Getting started

Use Node.js 24+, pnpm and Docker with Compose. Run the following commands from the repository root.

```bash
pnpm install
pnpm --filter @repo/shared build
cp -n .env.example .env
cp -n apps/web/.env.example apps/web/.env.local
```

Edit the copied files before starting the services. Replace the placeholder secrets in `.env` and keep the passwords in the connection URLs consistent with the service settings. See the [API configuration](apps/api/README.md#configuration) for email, OAuth and test settings.

```bash
docker compose up -d --wait postgres_db redis
pnpm --filter api migrate:dev up
pnpm --filter api dev
```

In a second terminal, run `pnpm --filter web dev`. Open [the web app](http://localhost:8557). The API listens on port 3000. Rebuild `@repo/shared` after changing its source because both apps import its compiled output.

The unqualified `docker compose up -d` also starts the API and runs migrations. The example URLs use localhost for an API running on the host. A containerized API needs the Compose service names `postgres_db` and `redis` in its connection URLs.

Before running `pnpm test`, [configure separate PostgreSQL and Redis databases](apps/api/README.md#testing). Tests delete data in both.

## Git hooks

Hooks are managed by [Husky](https://typicode.github.io/husky/) and installed automatically by `pnpm install`.

| Hook         | What it does                                                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pre-commit` | [lint-staged](https://github.com/lint-staged/lint-staged): Prettier on supported staged files, plus ESLint `--fix` on API JavaScript and TypeScript (configs: `.lintstagedrc.json`, `apps/api/.lintstagedrc.json`) |
| `commit-msg` | [commitlint](https://commitlint.js.org/): enforces [Conventional Commits](https://www.conventionalcommits.org/) (`commitlint.config.mjs`)                                                                          |
| `pre-push`   | `pnpm typecheck` across all workspaces                                                                                                                                                                             |

To skip hooks in an emergency, use `git commit --no-verify` / `git push --no-verify`.
