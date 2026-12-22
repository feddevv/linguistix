# Linguistix: how to build with it

Linguistix is a calm workspace for language teachers (Owners) and students (Members): Rooms, Meets, Lessons, Assignments. The look: white canvases, Whisper Lavender panels, 1px hairlines, ink text, one cobalt accent. No shadows, gradients or decorative illustration. The full spec is `guidelines/DESIGN.md`; read it before composing a screen.

## Scope

This snapshot is for browser prototypes. The Next.js app imports local components from `@/components/ui`. Check [the web guide](../../../apps/web/README.md) and the app's globals.css before reusing examples. Some typography and status utilities exist only in the bundle.

## Setup

No provider is needed. Paths below are relative to this snapshot. Load `components/bundle.css` and `components/bundle.js` as described under "Loading" below, then take components from `window.Linguistix`. The fonts (Mulish, Instrument Sans, Spline Sans Mono) come from Google Fonts through `components/bundle.css`. Dark theme: put `class="dark"` on an ancestor.

```jsx
const { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Icons } = window.Linguistix;
```

## Styling idiom: Tailwind v4 utility classes on the tokens

The components are shadcn/ui (radix-nova) styled with Tailwind classes, and `className` merges over their defaults. Style your own layout with the same utilities. They are precompiled into `components/bundle.css`, so stick to the families below. An arbitrary or uncommon class may not exist.

| Family | Classes |
|---|---|
| Color roles | `bg-`/`text-`/`border-` + `background`, `foreground`, `primary` (cobalt; `hover:bg-primary-hover`), `primary-foreground`, `secondary`/`secondary-foreground` (periwinkle pill), `muted`/`accent` (Whisper Lavender surface), `muted-foreground` (graphite body text), `border` (hairline), `destructive`, `card` |
| Status badges only | `bg-success-container text-on-success-container`, `bg-warning-container text-on-warning-container`, `bg-error-container text-on-error-container` |
| Type (size, line height, tracking, weight) | `text-display-lg`, `text-headline-lg`, `text-headline-md`, `text-title-lg` (each with `font-heading`, Mulish); `text-title-md`, `text-body-lg`, `text-body-md`, `text-body-sm`, `text-label-lg`, `text-label-md`, `text-label-sm` (Instrument Sans, the default) |
| Radius | `rounded-sm` 6, `rounded-md`/`rounded-lg` 8 (buttons, inputs, nested panels), `rounded-xl` 12 (cards, lists), `rounded-2xl` 16 (hero frames), `rounded-full` (badges) |
| Layout | `flex`, `grid grid-cols-12`, `col-span-*`, `gap-1…24`, `p-*`/`px-*`/`py-*` on a 4/8px rhythm (`gap-4` = 16px, `p-6` = 24px), `max-w-6xl mx-auto px-6` page container, `divide-y divide-border`, `tabular-nums` for times and counts |

## Rules the components need

- **Buttons:** for DESIGN.md's 40px buttons pass `className="h-10 px-6 text-label-lg"`. The variants map to the spec as follows: `default` is primary cobalt, `outline` is the white hairline secondary, and `ghost` is tertiary ("Log in").
- **Cards:** pass `className="rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]"` (hairline, 24px padding). Add `bg-muted` for the Filled card. Titles: `<CardTitle className="text-title-lg font-bold">`.
- **Inputs:** `className="h-11 px-4 text-body-md md:text-body-md"`. The `md:` copy is required. Labels take `className="text-label-lg"`.
- **Invalid fields:** `<Field data-invalid>` + `<Input aria-invalid>` + `<FieldError errors={[{ message }]} />`.
- **Toasts:** render `<Toaster />` once and call `window.Linguistix.toast.success('…')`, `toast('…')` or `toast.error('…')`.
- **Icons:** `Icons.<Name>` is a curated set of lucide icons, and nothing outside it is available: `ArrowLeft`, `ArrowRight`, `Bell`, `BookOpen`, `Calendar`, `CalendarClock`, `Check`, `ChevronDown`, `ChevronLeft`, `ChevronRight`, `CircleCheck`, `Clock`, `Copy`, `Eye`, `EyeOff`, `FileText`, `GraduationCap`, `Inbox`, `Info`, `Languages`, `Link`, `Loader2`, `Lock`, `LogOut`, `Mail`, `MessageSquare`, `Mic`, `MoreHorizontal`, `OctagonX`, `Paperclip`, `Pencil`, `Plus`, `Search`, `Settings`, `Star`, `Trash2`, `TriangleAlert`, `Upload`, `User`, `Users`, `Video`, `X`. Size them `size-4` and mark them `aria-hidden`.
- **Badges** have no component: use `<span className="rounded-full bg-secondary px-2.5 py-0.5 text-label-md text-secondary-foreground">Teacher · Owner</span>`, or the status pairs above.

## Where the truth lives

`components/bundle.css` (every compiled class), `tokens.css` / `tokens.json` (the tokens), `components/index.d.ts` (props), `components/<Name>/README.md` (examples per component), `guidelines/DESIGN.md` (voice, layout and the vocabulary Room / Meet / Lesson / Assignment; dates look like `Thu, Nov 28 · 16:00 – 16:50`).

## Example

```jsx
const { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Icons } = window.Linguistix;

<Card className="w-96 rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)] bg-muted">
  <CardHeader>
    <span className="text-label-md text-primary">Next Upcoming Meet</span>
    <CardTitle className="text-title-lg font-bold">Conversation practice</CardTitle>
    <CardDescription className="text-body-sm tabular-nums">Thu, Nov 28 · 16:00 – 16:50</CardDescription>
  </CardHeader>
  <CardContent>
    <Button className="h-10 gap-2 px-6 text-label-lg"><Icons.Video aria-hidden /> Join Meet</Button>
  </CardContent>
</Card>
```

## Bundle files

- `components/bundle.js` — every component, as one script that sets `window.Linguistix`.
- `components/bundle.css` — the one stylesheet: the library's tokens and component styles, joined.
- `components/<Name>/README.md` (usage, example JSX), `components/<Name>/preview.html` (the live preview), `components/index.d.ts` (every `<Name>Props`).
- `tokens.json` — the tokens this system's pages show, read from the library's custom properties; `tokens.css` is the same as CSS.
- `guidelines/` — the design system's own usage guidance (1 doc(s), see `guidelines/index.md`). Read these before composing larger layouts.

For a specific component, read `components/<Name>/README.md`.

## Loading

What to load, and in what order, is under "Consuming this system" at the end of this file.

Components are then available at `window.Linguistix.*`. Mount into a dedicated child node (e.g. `<div id="ds-root">`), not the host page's own React root, so the two trees don't collide:

```jsx
const { Button } = window.Linguistix;
ReactDOM.createRoot(document.getElementById('ds-root')).render(<Button />);
```

## Components

### actions
- `Button`
- `Toggle`
- `ToggleGroup`
- `ToggleGroupItem`

### layout
- `Card`
- `CardAction`
- `CardContent`
- `CardDescription`
- `CardFooter`
- `CardHeader`
- `CardTitle`
- `Separator`

### forms
- `Field`
- `FieldContent`
- `FieldDescription`
- `FieldError`
- `FieldGroup`
- `FieldLabel`
- `FieldLegend`
- `FieldSeparator`
- `FieldSet`
- `FieldTitle`
- `Input`
- `Label`

### feedback
- `Toaster`

---

## Consuming this system (generated — do not edit)

Every path named in this file is under `project/` in this design system: read `project/components/bundle.js`, not `components/bundle.js`.

`components/bundle.js` defines `window.Linguistix` (25 components). `components/bundle.css` is its stylesheet, with the library's own custom properties in it. `tokens.css` holds the tokens the pages of this system show. The bundle reads `window.React` and `window.ReactDOM`; `components/lib/react.js` sets both (React 19.3.0, the version the library was built against).
Build any UI by mounting these components. Never hand-build a control the system provides.

- **Any page:** load, in this order, `tokens.css`, `components/bundle.css`, `components/lib/react.js` and `components/bundle.js`. A script here is a classic script, not a module.
- **Design canvas:** copy `tokens.css`, `components/bundle.css`, `components/bundle.js` and `components/index.d.ts` in full, each to the same path under the canvas's `project/ds/<folder>/`. Link the stylesheets in that order, before the script. Leave `components/lib/` out: the artboard supplies React. The editor's Properties panel reads each component's props from `components/index.d.ts`. Mount a component with `<x-import component-from-global-scope="Linguistix.<Comp>">`.
- **Slides deck, or any surface that cannot run the bundle:** take `tokens.json`; a deck mounts no components.

**Where to read more:** a component's props: `<Comp>Props` in `components/index.d.ts`; how to use a component, with examples: `components/<Comp>/README.md`; token values: `tokens.json`; the system's own guidance: `guidelines/`.
