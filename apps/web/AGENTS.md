<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# apps/web/CLAUDE.md

Frontend-specific guidance. General architecture, commands and conventions are in the root `CLAUDE.md`; this file only adds what applies inside `apps/web`.

## Checks

- lint-staged only runs Prettier on web files. Run `pnpm lint` yourself before committing.
- Don't edit `AGENTS.md`: `next dev` rewrites it.

## Next.js setup

- `next.config.ts` enables `cacheComponents` and `partialPrefetching`. Data fetching, `cookies()`/`headers()` and auth checks follow the Cache Components model. Read `01-app/02-guides/authentication-with-cache-components.md`, `migrating-to-cache-components.md` and `adopting-partial-prefetching.md` in the Next docs before writing data-loading or auth code.
- Layouts and pages are typed with the generated global helpers `LayoutProps<'/route'>` / `PageProps<'/route'>`; don't hand-write props types for them.
- Pages stay Server Components and export `metadata` with just a `title`; the root layout's template appends `— Linguistix`. Put interactivity in small `'use client'` leaf components (`role-select.tsx`, `password-field.tsx`).

## File layout

- `@/*` resolves to `apps/web/`.
- Colocate components with the route that uses them (`register/role-select.tsx`); components shared across a route group live at the group root (`(auth)/email-field.tsx`); app-wide components go in `components/`, hand-made SVG icons in `components/icons/`.
- Import `cn` from `@/lib/utils`, never straight from the `cn` package (shadcn's drop-in for clsx + tailwind-merge). `lib/utils.ts` builds it with `createCn` so the custom type tokens (`text-label-lg`, `text-title-lg`, …) merge as font sizes; the stock `cn` reads them as text colors and drops classes like `text-primary-foreground`. Add any new `text-*` token to its list. Re-added shadcn components import from `cn` again: repoint them.

## shadcn/ui

- Style is `radix-nova`; primitives import from the `radix-ui` umbrella package. Icons are **lucide-react**, not Material Symbols as DESIGN.md says. Mark decorative icons `aria-hidden`.
- Files in `components/ui/` have local edits (e.g. `button.tsx`: `hover:bg-primary-hover`, `hover:cursor-pointer`). Re-adding a component with overwrite drops them, so diff before accepting.
- Primitives ship shadcn defaults that clash with DESIGN.md. Override at the call site:
  - Inputs: `h-11 px-4 text-body-md md:text-body-md`. The `md:` copy is needed, because `Input` sets `md:text-sm` and a plain `text-body-md` loses at that breakpoint.
  - Cards: `rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]` (no shadows, hairline, 24px padding).
  - Labels: `text-label-lg`; buttons: `h-10 text-label-lg`.
- Links and other non-`Button` focusables use the `focusRing` class string (2px cobalt outline, 2px offset), currently defined per file in `(auth)`.

## Styling with the tokens

- Tailwind v4 with no `tailwind.config`: tokens live in `@theme inline` in `app/globals.css`, compiled through the Turbopack CSS loader set in `next.config.ts`.
- Use shadcn role classes, not DESIGN.md role names or hex values. Mapping: `primary` = cobalt (`bg-primary-hover` for its hover), `muted`/`accent` = Whisper Lavender surface, `secondary` / `secondary-foreground` = periwinkle pill, `muted-foreground` = Graphite, `border`/`input` = hairline, `destructive` = error. Raw hex is only for brand assets like `GoogleIcon`.
- The radius scale is overridden: `rounded-sm` 6px, `rounded-md` and `rounded-lg` 8px, `rounded-xl` 12px, `rounded-2xl` 16px.
- Only part of the DESIGN.md type scale is defined so far: `headline-md`, `title-md`, `body-md`, `body-sm`, `label-lg`, `label-md`. Add any other token (`display-lg`, `headline-lg`, `title-lg`, `body-lg`, `label-sm`) to `@theme` before using it; an undefined `text-*` class silently does nothing.
- Type tokens set size, line height, tracking and weight but not the family. Fonts are `font-sans` (Instrument Sans, the default), `font-heading` (Mulish) and `font-mono` (Spline Sans Mono), so pair headline and display tokens with `font-heading`.

## Talking to the API

- Reuse Zod schemas and DTO types from `@repo/shared` (`"@repo/shared": "workspace:*"` + `transpilePackages` in `next.config.ts` if importing raw TS from `src/`).
- Auth lives in `HttpOnly` cookies set by the API; include `credentials: 'include'` on browser requests.

## Testing

### Tools

- Vitest — test runner and unit testing.
- React Testing Library (RTL) — component and integration testing.
- MSW — API mocking.
- Playwright — end-to-end testing.

### General Principles

- Test observable behavior, not implementation details.
- Write tests based on the expected behavior and requirements, not the current implementation. Tests must expose existing bugs rather than accommodate them.
- If the expected behavior is unclear, ask for clarification instead of making assumptions.
- If the test level (unit, integration, or E2E) is not specified, propose an appropriate level, explain why, and wait for confirmation.
- Avoid unnecessary duplication of test coverage across different test levels.
- Do not modify existing assertions or production code solely to make failing tests pass.

### API Mocking

- Use MSW to mock API requests in component and integration tests.
- Use shared MSW handlers for common successful responses.
- Override handlers within individual tests for scenario-specific responses, such as errors or empty results.
- Do not reproduce backend business logic in MSW handlers.
- Use `../api/docs/api/openapi.yaml` as the primary reference for API contracts, including request and response schemas and HTTP status codes.
- If the API contract is unclear or inconsistent with the implementation, report the discrepancy.

### Test Quality

- Prefer accessible queries such as `getByRole` and `getByLabelText` over test IDs when possible.
- Use `@testing-library/user-event` to simulate user interactions in RTL tests.
- Cover relevant successful scenarios, error scenarios, and edge cases.
- Keep tests independent, deterministic, and readable.
- Avoid arbitrary delays and fixed timeouts when waiting for asynchronous behavior.
- Follow existing test structure and naming conventions.
