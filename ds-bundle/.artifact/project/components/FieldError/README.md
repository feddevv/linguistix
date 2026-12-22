# FieldError

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Field, FieldError, Input, Label } = window.Linguistix;
```

## Props

```ts
interface FieldErrorProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
  errors?: { message?: string; }[];
}
```

## Examples

### Single

```jsx
() => (
  <Field data-invalid className="w-96 gap-1">
    <Label htmlFor="fe-email" className="text-label-lg">Email</Label>
    <Input id="fe-email" aria-invalid defaultValue="maya@linguistix" className="h-11 px-4 text-body-md md:text-body-md" />
    <FieldError errors={[{ message: 'Enter a valid email address.' }]} />
  </Field>
)
```

### Multiple

```jsx
() => (
  <Field data-invalid className="w-96 gap-1">
    <Label htmlFor="fe-pw" className="text-label-lg">Password</Label>
    <Input id="fe-pw" type="password" aria-invalid defaultValue="abc" className="h-11 px-4 text-body-md md:text-body-md" />
    <FieldError
      errors={[
        { message: 'Use at least 8 characters.' },
        { message: 'Include at least one number.' },
      ]}
    />
  </Field>
)
```
