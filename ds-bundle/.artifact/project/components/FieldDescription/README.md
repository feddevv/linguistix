# FieldDescription

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Field, FieldDescription, Input, Label } = window.Linguistix;
```

## Props

```ts
interface FieldDescriptionProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### Helper

```jsx
() => (
  <Field className="w-96 gap-1">
    <Label htmlFor="fd-pw" className="text-label-lg">Password</Label>
    <Input id="fd-pw" type="password" placeholder="Enter your password" className="h-11 px-4 text-body-md md:text-body-md" />
    <FieldDescription className="text-body-sm">At least 8 characters, with one number.</FieldDescription>
  </Field>
)
```
