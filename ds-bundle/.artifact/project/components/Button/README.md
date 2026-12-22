# Button

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Button, Icons } = window.Linguistix;
```

## Props

```ts
interface ButtonProps {
/** Visual style. default = solid cobalt primary CTA; outline = white with hairline (DESIGN.md "secondary"); secondary = periwinkle wash; ghost = transparent, lavender on hover ("Log in"); destructive = soft red; link = cobalt text link. */ variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link"; /** Height: xs 24px, sm 28px, default 32px, lg 36px; icon* = square icon buttons. DESIGN.md buttons are 40px: pass className="h-10 px-6 text-label-lg". */ size?: "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"; /** Render the single child element (e.g. an <a>) with button styling. */ asChild?: boolean; type?: "button" | "submit" | "reset"; disabled?: boolean; onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void; "aria-label"?: string; className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
```

## Examples

### Primary

```jsx
() => (
  <div className="flex flex-wrap items-center gap-4">
    <Button className="h-10 px-6 text-label-lg">Create a Room</Button>
    <Button variant="outline" className="h-10 px-6 text-label-lg">
      See how it works
    </Button>
    <Button variant="ghost" className="h-10 px-6 text-label-lg">
      Log in
    </Button>
  </div>
)
```

### Variants

```jsx
() => (
  <div className="flex flex-wrap items-center gap-3">
    <Button>Default</Button>
    <Button variant="outline">Outline</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="destructive">Delete Lesson</Button>
    <Button variant="link">View all</Button>
  </div>
)
```

### WithIcon

```jsx
() => (
  <div className="flex flex-wrap items-center gap-3">
    <Button className="h-10 gap-2 px-6 text-label-lg">
      <Icons.Video aria-hidden />
      Join Meet
    </Button>
    <Button variant="outline" className="h-10 gap-2 px-6 text-label-lg">
      <Icons.Plus aria-hidden />
      New Assignment
    </Button>
    <Button variant="outline" size="icon-lg" aria-label="More options">
      <Icons.MoreHorizontal aria-hidden />
    </Button>
  </div>
)
```

### Sizes

```jsx
() => (
  <div className="flex flex-wrap items-center gap-3">
    <Button size="xs">Extra small</Button>
    <Button size="sm">Small</Button>
    <Button>Default</Button>
    <Button size="lg">Large</Button>
    <Button className="h-10 px-6 text-label-lg">Marketing CTA</Button>
  </div>
)
```

### Disabled

```jsx
() => (
  <div className="flex flex-wrap items-center gap-3">
    <Button disabled className="h-10 px-6 text-label-lg">
      Sign up
    </Button>
    <Button variant="outline" disabled className="h-10 px-6 text-label-lg">
      Continue with Google
    </Button>
  </div>
)
```
