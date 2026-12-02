# Linguistix Web

Next.js frontend for Linguistix. UI is built with [shadcn/ui](https://ui.shadcn.com) on Tailwind CSS v4; design tokens live in `app/globals.css` and are documented in `DESIGN.md`.

```bash
pnpm dev     # http://localhost:3000
pnpm build
pnpm lint
```

Add shadcn components with `pnpm dlx shadcn@latest add <component>` (run from `apps/web`).
