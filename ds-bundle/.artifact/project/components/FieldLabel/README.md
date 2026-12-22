# FieldLabel

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Field, FieldLabel, Input } = window.Linguistix;
```

## Props

```ts
interface FieldLabelProps {
/** id of the control this labels. */ htmlFor?: string; className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
```

## Examples

### Default

```jsx
() => (
  <Field className="w-80 gap-1">
    <FieldLabel htmlFor="fl-room" className="text-label-lg">Room name</FieldLabel>
    <Input id="fl-room" placeholder="Spanish B1 · Maya" className="h-11 px-4 text-body-md md:text-body-md" />
  </Field>
)
```
