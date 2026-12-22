# Linguistix Web

The Next.js app provides registration, login and email verification. It uses React Query, Axios and shared Zod schemas from `@repo/shared`.

## Local development

Follow the [repository setup](../../README.md#getting-started) to install dependencies, build `@repo/shared` and start the API. The web app reads `apps/web/.env.local` from [the web template](.env.example).

```dotenv
NEXT_PUBLIC_BACKEND_URL=http://localhost:3000
```

Use the API origin without an `/api` suffix. This value is public and gets bundled for the browser. Keep secrets in the API environment. The [Axios client](lib/axios.ts) sends cookies with requests, so the API's `FRONTEND_URL` must match the browser origin, including the port.

Run these commands from `apps/web`.

| Command              | Purpose                                                             |
| -------------------- | ------------------------------------------------------------------- |
| `pnpm dev`           | Start Next.js at <http://localhost:8557>.                           |
| `pnpm lint`          | Run ESLint.                                                         |
| `pnpm typecheck`     | Check TypeScript without emitting files.                            |
| `pnpm build`         | Build for production.                                               |
| `pnpm start -p 8557` | Serve a completed production build on the same port as development. |

## UI

The app uses [shadcn/ui](https://ui.shadcn.com) and Tailwind CSS v4. Check [globals.css](app/globals.css) for implemented tokens and [DESIGN.md](DESIGN.md) for design guidance. Components live in [components/ui](components/ui). Use Lucide icons and import `cn` from `@/lib/utils` so custom typography classes merge correctly.

Add components with `pnpm dlx shadcn@latest add <component>` from `apps/web`. Review generated changes before overwriting local customizations.
