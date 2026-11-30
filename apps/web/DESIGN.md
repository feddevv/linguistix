# Design System: Linguistix

**Project ID:** 12799168270597931945

Source: the Stitch project "Linguistix", which has one design-system node ("Linguistix - Design System") and one screen ("Linguistix — Landing Page", desktop, 1280 × 1884).

## 1. Visual Theme & Atmosphere

Linguistix is a workspace where language teachers and students keep lessons, scheduled meets and assignments together. The look is **clean, calm SaaS minimalism** in the spirit of Linear, Notion and shadcn/ui: airy, orderly, quietly confident, and focused on getting work done.

- **Mood:** Calm, legible, low-noise. The interface should feel like a tidy desk rather than a busy group chat. The hero line ("Language lessons without the messenger chaos.") sums up the product's promise.
- **Density:** Generous whitespace on marketing surfaces. Inside product UI (room previews, lesson lists) it gets moderately dense, with tight rows divided by hairlines.
- **Character:** Crisp white canvases, very light lavender-grey tinted panels, 1px hairline borders, dark slate-ink text, and **one** saturated accent (deep cobalt blue). No stock photos, gradients, glassmorphism, heavy shadows or decorative illustration. Visual interest comes from realistic product UI (a room preview card, status badges, timestamps), not from ornament.
- **Motion:** Crisp, quick and restrained. State changes take 150ms ease-out and surfaces enter in 220ms on a decelerating curve (`cubic-bezier(0.2, 0, 0, 1)`). Nothing loops, bounces or animates just for show.

## 2. Color Palette & Roles

The palette follows a Material-3-style role structure: neutral, slightly cool and violet-tinted surfaces around a single cobalt accent. Semantic status colors appear **only** on status badges, never as decoration.

### Light theme (primary)

**Accent**

- **Deep Cobalt Blue** (#0037B0): `primary`. Primary CTAs ("Create a Room", "Get Started", "Join Meet"), the active/scheduled dot indicator, accent labels ("Next Upcoming Meet", "Reminder · In 2 hours"), feature icons, focus rings, and the hover border on interactive cards.
- **Brighter Royal Blue** (#1D4ED8): `primary-container`. The hover state of primary buttons: a slight lift in brightness, not a darker press.
- **Pure White** (#FFFFFF): `on-primary`. Text and icons on cobalt.

**Secondary (soft indigo, for role pills)**

- **Faint Periwinkle Wash** (#EFEFFF): `secondary-container`. Background of neutral status/role pills ("Teacher · Owner", "Reviewed").
- **Midnight Indigo** (#1D2C63): `on-secondary-container`. Text on those pills.
- **Dusty Indigo** (#4D5B94): `secondary`. Reserved for secondary emphasis.

**Surfaces & ink**

- **Crisp White** (#FFFFFF): `background` / `surface-container-lowest`. Page canvas, navbar, footer, outlined cards, list containers, secondary buttons.
- **Whisper Lavender-Grey** (#F3F2FE): `surface-container-low`. "Filled" cards, nested panels, the room-preview header bar, the bottom CTA banner, and hover fill for ghost/secondary buttons.
- **Soft Lavender Mist** (#EDEDF9) / (#E8E7F3) / (#E2E1ED): `surface-container` / `-high` / `-highest`. Deeper tonal layers when nesting goes beyond two levels.
- **Ink Slate** (#1A1B23): `on-surface` / `on-background`. Headlines, titles and primary text. Near-black with a cool undertone, never pure #000.
- **Graphite Slate** (#434655): `on-surface-variant`. Body copy, descriptions, metadata, ghost-button text, footer links.
- **Pewter** (#747686): `outline`. Subdued helper labels.
- **Pale Steel Hairline** (#C4C5D7): `outline-variant`. **The** border color: every card, divider, navbar rule, and secondary button stroke.

**Semantic status (badges only)**

- **Fresh Mint Wash** (#DCFCE7) with **Deep Forest** text (#14532D): success badges ("Submitted"). Solid success: #15803D.
- **Butter Cream Wash** (#FEF3C7) with **Burnt Umber** text (#78350F): warning badges ("Due Tomorrow"). Solid warning: #B45309.
- **Rose Blush Wash** (#FFDAD6) with **Oxblood** text (#93000A): error containers. Solid error: #BA1A1A.
- **Rust** (#7F2500) / container (#A73400): `tertiary`. Defined but unused on the landing page; keep it for rare, distinct highlights.

### Dark theme (defined, `class`-based)

- Canvas **Midnight Ink** (#11131B). Deepest well #0C0E16. Raised panels #1A1B23 → #1E1F27 → #282932 → #33343D.
- Text **Moonlit Lavender** (#E2E1ED). Muted text #C4C5D7. Hairlines #434655.
- Accent flips to **Pale Periwinkle** (#B7C4FF) with deep navy text (#002682). Error becomes #FFB4AB.

## 3. Typography Rules

There are three families, each with a distinct job:

- **Mulish**: geometric, friendly sans for **display, headlines, and large titles**. Heavy weights (700–800) with **tight negative tracking** that grows tighter as size increases, so headings feel dense and confident.
- **Instrument Sans**: neutral, highly legible grotesque for **body copy, UI labels, small titles and buttons**. 400 for reading text, 600 for labels and buttons.
- **Spline Sans Mono**: specified for `label-sm` (timestamps, durations, counts). _Note:_ the landing page's Tailwind config maps `font-label` to Instrument Sans, so `label-sm` currently renders in Instrument Sans with `tabular-nums`. Pick one when implementing; the design-system intent is mono.

| Token              | Family           | Size / Line | Weight | Tracking | Use                                      |
| ------------------ | ---------------- | ----------- | ------ | -------- | ---------------------------------------- |
| display-lg         | Mulish           | 52 / 58px   | 800    | −1.2px   | Hero headline (desktop)                  |
| display-lg-mobile  | Mulish           | 32 / 38px   | 800    | −0.6px   | Hero headline (mobile)                   |
| headline-lg        | Mulish           | 36 / 44px   | 700    | −0.6px   | Section headings                         |
| headline-lg-mobile | Mulish           | 28 / 34px   | 700    | −0.4px   | Section headings (mobile)                |
| headline-md        | Mulish           | 24 / 30px   | 700    | −0.3px   | CTA banner heading                       |
| title-lg           | Mulish           | 20 / 28px   | 700    | −0.2px   | Card titles, wordmark                    |
| title-md           | Instrument Sans  | 16 / 24px   | 600    | −0.1px   | List-row titles, sub-headings            |
| body-lg            | Instrument Sans  | 18 / 28px   | 400    | 0        | Hero sub-copy                            |
| body-md            | Instrument Sans  | 15 / 24px   | 400    | 0        | Default paragraph text                   |
| body-sm            | Instrument Sans  | 13 / 20px   | 400    | 0        | Metadata, footer, helper text            |
| label-lg           | Instrument Sans  | 14 / 20px   | 600    | 0        | Button labels                            |
| label-md           | Instrument Sans  | 12 / 16px   | 600    | +0.2px   | Badges, accent eyebrow labels            |
| label-sm           | Spline Sans Mono | 11 / 16px   | 500    | +0.3px   | Durations, counts ("50 min", "3 active") |

**Rules**

- All times, dates and counts use `tabular-nums` (e.g., "Thu, Nov 28 · 16:00 – 16:50").
- Headlines use `text-balance`; paragraphs use `text-pretty` and a readable measure (`max-w-prose` / `max-w-2xl`).
- Sentence case for headlines and body. Short title case for primary CTAs only.
- Icons are **Material Symbols Outlined**, sized to the adjacent text token (`title-md` / `title-lg`) and usually tinted cobalt next to feature headings.

## 4. Component Stylings

- **Buttons:** Gently rounded rectangles (8px corners), never pill-shaped. Labels use `label-lg` (14px / 600). Standard padding is 24px × 10px; compact padding is 16px × 8px.
  - _Primary:_ solid Deep Cobalt (#0037B0) with white text. On hover it brightens to Royal Blue (#1D4ED8).
  - _Secondary:_ white fill, 1px Pale Steel hairline (#C4C5D7) and Ink Slate text. On hover it fills with Whisper Lavender (#F3F2FE).
  - _Tertiary / ghost:_ transparent with Graphite text. On hover it gets a Whisper Lavender fill and Ink text. Used for "Log in".
  - _Icon button:_ 36 × 36px square, hairline border, Graphite icon at 18px.
  - _With icon:_ a leading Material Symbol with an 8px gap ("Join Meet" with `videocam`).
  - _All buttons:_ 150ms ease-out color transitions; a 2px cobalt focus outline offset by 2px; disabled at 40% opacity with pointer events off.
- **Cards / Containers:** Softly rounded (12px) with a 1px Pale Steel hairline and 24px padding. Internal gaps are 16px, and title-to-subtitle gaps are 4px. There are no shadows.
  - _Outlined:_ white surface. The default.
  - _Filled:_ Whisper Lavender (#F3F2FE) surface, used to highlight one thing ("Next Upcoming Meet").
  - _Action:_ an outlined card with a footer separated by a top hairline, holding right-aligned buttons.
  - _Interactive (link):_ on hover the border turns cobalt and the fill shifts to Whisper Lavender.
  - _Nested panels inside cards:_ 8px corners, hairline, and the _opposite_ tone of the parent (white inside lavender, lavender inside white). This alternation creates depth without shadows.
  - _Hero product preview:_ the only large frame. It has 16px corners, a hairline border, a faint `shadow-sm` lift, a lavender header bar with a bottom hairline, and clipped overflow.
- **Lists:** Hairline-bordered 12px container with `divide-y` hairline separators. Rows have 16px padding, a title (`title-md`) over metadata (`body-sm`, tabular), and a status badge aligned right.
- **Badges:** Fully pill-shaped, 10px × 2px padding, `label-md` (12px / 600).
  - _Status/role:_ Periwinkle wash with Midnight Indigo text plus a hairline ("Teacher · Owner", "Reviewed"). The Member/Student pill uses a white fill and Graphite text.
  - _Success / Warning:_ mint or butter wash with dark text and no border.
  - _Numeric:_ solid cobalt pill, 20px tall and at least 20px wide, `label-sm` tabular digits.
  - _Dot:_ an 8px solid cobalt circle marking "scheduled/active".
- **Navigation bar:** Sticky, 64px tall, white, with a bottom hairline. The logo mark and "Linguistix" wordmark (`title-lg`) sit on the left; the ghost "Log in" and primary "Get Started" sit on the right.
- **Footer:** White, with a top hairline and 24px vertical padding. Copyright on the left; Graphite `body-sm` links on the right that darken to Ink on hover.
- **Inputs / Forms:** _Not yet designed in Stitch._ Derive them from the system: 8px corners, white fill, 1px Pale Steel hairline, Ink text with Pewter (#747686) placeholder, `body-md` text, and a 2px cobalt focus outline. Error state uses #BA1A1A for the border and helper text.

## 5. Layout Principles

- **Container:** a centered, fixed max width of 1152px (`max-w-6xl`) with 24px horizontal page margins (20–24px on mobile).
- **Spacing scale:** a strict 4/8px rhythm: `gutter-xs` 4px, `gutter-sm` 8px, `gutter-md` 16px, `gutter-lg` 24px, `gutter-xl` 32px, `section` 64px (up to 96px for marketing breathing room).
- **Vertical rhythm:** sections are separated by 64px of padding and often by a full-width top hairline, not by background color changes.
- **Hero:** centered in a `max-w-3xl` column: headline, sub-copy, and a CTA pair with 16px between buttons. A 48px gap follows, then a wider (`max-w-4xl`) product-preview frame.
- **Grids:** a 12-column grid with 24px gutters. Bento compositions are asymmetric (7 + 5 over a full-width 12), and the room preview splits 5 + 7. Everything collapses to a single column below `md`.
- **Elevation:** almost flat. Depth comes from **tonal surface alternation** (white ↔ #F3F2FE) and **1px hairlines** (#C4C5D7). The only shadow in the system is a whisper-soft `shadow-sm` on the hero preview frame.
- **Corner scale:** 6px for compact tags, 8px for buttons, inputs and nested panels, 12px for cards and list containers, 16px for hero and CTA-banner frames, and full pills for badges.

## 6. Voice & Content

- **Tone:** direct, calm and practical, written for working tutors and focused students. Avoid hype words ("Revolutionize", "Seamlessly", "Elevate").
- **Vocabulary:** **Room** is the shared workspace. **Owner** is the teacher and **Member** is the student. **Meet** is a scheduled live session, **Lesson** is a structured study entry, and **Assignment** is tracked homework.
- **CTAs:** start with a verb and say exactly what happens: "Create a Room", "Join Meet", "See how it works".
- **Dates:** formatted like `Thu, Nov 28 · 16:00 – 16:50`, using a middle dot (·) as the separator.
