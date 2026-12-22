# ToggleGroupItem

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { ToggleGroup, ToggleGroupItem } = window.Linguistix;
```

## Props

```ts
interface ToggleGroupItemProps {
/** Required: the value this item contributes to the group. */ value: string; disabled?: boolean; variant?: "default" | "outline"; size?: "default" | "sm" | "lg"; "aria-label"?: string; className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
```

## Examples

### InGroup

```jsx
() => (
  <ToggleGroup type="single" variant="outline" spacing={0} defaultValue="all" aria-label="Filter assignments">
    <ToggleGroupItem value="all">All</ToggleGroupItem>
    <ToggleGroupItem value="due">Due</ToggleGroupItem>
    <ToggleGroupItem value="reviewed">Reviewed</ToggleGroupItem>
    <ToggleGroupItem value="disabled" disabled>
      Archived
    </ToggleGroupItem>
  </ToggleGroup>
)
```
