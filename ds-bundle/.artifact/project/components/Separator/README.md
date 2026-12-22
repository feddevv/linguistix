# Separator

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Separator } = window.Linguistix;
```

## Props

```ts
interface SeparatorProps {
orientation?: "horizontal" | "vertical"; /** true (default): purely visual, hidden from assistive tech. */ decorative?: boolean; className?: string; style?: React.CSSProperties;
}
```

## Examples

### Horizontal

```jsx
() => (
  <div className="flex w-80 flex-col gap-4">
    <span className="text-title-md">Upcoming</span>
    <Separator />
    <span className="text-body-md text-muted-foreground">No Meets scheduled this week.</span>
  </div>
)
```

### WithLabel

```jsx
() => (
  <div className="flex w-80 items-center gap-2">
    <Separator className="flex-1" />
    <span className="text-label-md text-muted-foreground">or</span>
    <Separator className="flex-1" />
  </div>
)
```

### Vertical

```jsx
() => (
  <div className="flex h-6 items-center gap-3 text-body-sm text-muted-foreground">
    <span>12 lessons</span>
    <Separator orientation="vertical" />
    <span>3 assignments</span>
    <Separator orientation="vertical" />
    <span>2 members</span>
  </div>
)
```
