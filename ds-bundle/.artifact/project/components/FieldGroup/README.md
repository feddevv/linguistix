# FieldGroup

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Button, Field, FieldGroup, FieldSeparator, Input, Label } = window.Linguistix;
```

## Props

```ts
interface FieldGroupProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### SignIn

```jsx
() => (
  <FieldGroup className="w-96 gap-4">
    <Field className="gap-1">
      <Label htmlFor="fg-email" className="text-label-lg">Email</Label>
      <Input id="fg-email" type="email" placeholder="maya@linguistix.app" className="h-11 px-4 text-body-md md:text-body-md" />
    </Field>
    <Field className="gap-1">
      <Label htmlFor="fg-pw" className="text-label-lg">Password</Label>
      <Input id="fg-pw" type="password" placeholder="Enter your password" className="h-11 px-4 text-body-md md:text-body-md" />
    </Field>
    <Button className="mt-1 h-10 w-full text-label-lg">Sign in</Button>
    <FieldSeparator>or</FieldSeparator>
    <Button variant="outline" className="h-10 w-full text-label-lg">Continue with Google</Button>
  </FieldGroup>
)
```
