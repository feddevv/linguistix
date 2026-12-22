# FieldContent

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Field, FieldContent, FieldDescription, FieldLabel, Icons, Toggle } = window.Linguistix;
```

## Props

```ts
interface FieldContentProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### HorizontalRow

```jsx
() => (
  <Field orientation="horizontal" className="w-96">
    <FieldContent>
      <FieldLabel htmlFor="fc-rec" className="text-label-lg">Record Meets</FieldLabel>
      <FieldDescription className="text-body-sm">Members can rewatch sessions for 30 days.</FieldDescription>
    </FieldContent>
    <Toggle id="fc-rec" variant="outline" defaultPressed aria-label="Record Meets">
      <Icons.Video aria-hidden />
    </Toggle>
  </Field>
)
```
