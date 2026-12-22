# FieldLegend

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { FieldDescription, FieldLegend, FieldSet } = window.Linguistix;
```

## Props

```ts
interface FieldLegendProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
  variant?: "label" | "legend";
}
```

## Examples

### Legend

```jsx
() => (
  <FieldSet className="w-96">
    <FieldLegend>Notifications</FieldLegend>
    <FieldDescription>Choose what reaches your inbox.</FieldDescription>
  </FieldSet>
)
```

### LabelVariant

```jsx
() => (
  <FieldSet className="w-96">
    <FieldLegend variant="label">Meet reminders</FieldLegend>
    <FieldDescription>Sent 2 hours before a Meet starts.</FieldDescription>
  </FieldSet>
)
```
