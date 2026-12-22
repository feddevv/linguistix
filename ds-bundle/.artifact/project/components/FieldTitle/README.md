# FieldTitle

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Field, FieldContent, FieldDescription, FieldTitle } = window.Linguistix;
```

## Props

```ts
interface FieldTitleProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### Default

```jsx
() => (
  <Field className="w-96">
    <FieldContent>
      <FieldTitle className="text-label-lg">Weekly summary</FieldTitle>
      <FieldDescription className="text-body-sm">
        Every Monday: upcoming Meets and assignments due this week.
      </FieldDescription>
    </FieldContent>
  </Field>
)
```
