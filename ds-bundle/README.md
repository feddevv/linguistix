# Linguistix: how to build with it

Linguistix is a calm workspace for language teachers (Owners) and students (Members): Rooms, Meets, Lessons, Assignments. The look: white canvases, Whisper Lavender panels, 1px hairlines, ink text, one cobalt accent. No shadows, gradients or decorative illustration. The full spec is `guidelines/DESIGN.md`; read it before composing a screen.

## Scope

This snapshot is for browser prototypes. The Next.js app imports local components from `@/components/ui`. Check [the web guide](../apps/web/README.md) and the app's globals.css before reusing examples. Some typography and status utilities exist only in the bundle.

## Setup

No provider is needed. Load `styles.css` and `_ds_bundle.js` as described under "Loading" below, then take components from `window.Linguistix`. The fonts (Mulish, Instrument Sans, Spline Sans Mono) come from Google Fonts through `styles.css`. Dark theme: put `class="dark"` on an ancestor.

```jsx
const { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Icons } = window.Linguistix;
```

## Styling idiom: Tailwind v4 utility classes on the tokens

The components are shadcn/ui (radix-nova) styled with Tailwind classes, and `className` merges over their defaults. Style your own layout with the same utilities. They are precompiled into `styles.css`, so stick to the families below. An arbitrary or uncommon class may not exist.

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

## Reference files

See [design guidelines](guidelines/DESIGN.md), [compiled styles](_ds_bundle.css) and [component examples](components/actions/Button/Button.prompt.md). The [internal snapshot](.artifact/project/README.md) has a separate layout and loading sequence.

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

- `_ds_bundle.js` — the whole-DS bundle at the project root; loads every component to `window.Linguistix`. First line is a `/* @ds-bundle: … */` metadata header.
- `styles.css` — the single stylesheet entry: it imports the compiled styles (`_ds_bundle.css`). Link this one file.
- `components/<group>/<Name>/<Name>.prompt.md` (example JSX + variants), `<Name>.d.ts` (types), `<Name>.html` (variant grid).
- `guidelines/` — the design system's own usage guidance (1 doc(s), see `guidelines/index.md`). Read these before composing larger layouts.



## Loading

Load the bundled React and ReactDOM globals before the component script. Skip the vendor script if the host already supplies both.

```html
<link rel="stylesheet" href="styles.css">
<script src="_vendor/react.js"></script>
<script src="_ds_bundle.js"></script>
```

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
