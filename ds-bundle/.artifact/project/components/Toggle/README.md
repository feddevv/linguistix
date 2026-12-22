# Toggle

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Icons, Toggle } = window.Linguistix;
```

## Props

```ts
interface ToggleProps {
variant?: "default" | "outline"; size?: "default" | "sm" | "lg"; pressed?: boolean; defaultPressed?: boolean; onPressedChange?: (pressed: boolean) => void; disabled?: boolean; "aria-label"?: string; className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
```

## Examples

### Default

```jsx
() => (
  <div className="flex items-center gap-2">
    <Toggle aria-label="Mute microphone">
      <Icons.Mic aria-hidden />
    </Toggle>
    <Toggle aria-label="Star lesson" defaultPressed>
      <Icons.Star aria-hidden />
    </Toggle>
  </div>
)
```

### Outline

```jsx
() => (
  <div className="flex items-center gap-2">
    <Toggle variant="outline">
      <Icons.Eye aria-hidden />
      Show answers
    </Toggle>
    <Toggle variant="outline" defaultPressed>
      <Icons.Languages aria-hidden />
      Translate
    </Toggle>
  </div>
)
```

### Sizes

```jsx
() => (
  <div className="flex items-center gap-2">
    <Toggle variant="outline" size="sm">Small</Toggle>
    <Toggle variant="outline">Default</Toggle>
    <Toggle variant="outline" size="lg">Large</Toggle>
  </div>
)
```

## Related

`ToggleGroup`, `ToggleGroupItem`
