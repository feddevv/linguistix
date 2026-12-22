# FieldSet

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Field, FieldDescription, FieldGroup, FieldLegend, FieldSet, Input, Label } = window.Linguistix;
```

## Props

```ts
interface FieldSetProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### Profile

```jsx
() => (
  <FieldSet className="w-96">
    <FieldLegend className="font-heading font-bold data-[variant=legend]:text-title-lg">Profile</FieldLegend>
    <FieldDescription className="text-body-sm">Shown to members of your Rooms.</FieldDescription>
    <FieldGroup className="gap-4">
      <Field className="gap-1">
        <Label htmlFor="fs-first" className="text-label-lg">First name</Label>
        <Input id="fs-first" defaultValue="Maya" className="h-11 px-4 text-body-md md:text-body-md" />
      </Field>
      <Field className="gap-1">
        <Label htmlFor="fs-last" className="text-label-lg">Last name</Label>
        <Input id="fs-last" defaultValue="Lindqvist" className="h-11 px-4 text-body-md md:text-body-md" />
      </Field>
    </FieldGroup>
  </FieldSet>
)
```
