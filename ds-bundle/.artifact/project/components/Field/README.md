# Field

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Field, FieldDescription, FieldError, FieldGroup, Input, Label } = window.Linguistix;
```

## Props

```ts
interface FieldProps {
/** vertical (default): label above control; horizontal: label beside control (checkbox/switch rows); responsive: vertical until the parent FieldGroup is md wide. */ orientation?: "vertical" | "horizontal" | "responsive"; /** Set "true" to tint the field destructive (pair with aria-invalid on the control). */ "data-invalid"?: boolean; "data-disabled"?: boolean; className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
```

## Examples

### Default

```jsx
() => (
  <div className="w-96">
    <Field className="gap-1">
      <Label htmlFor="email" className="text-label-lg">
        Email
      </Label>
      <Input id="email" type="email" placeholder="maya@linguistix.app" className="h-11 px-4 text-body-md md:text-body-md" />
    </Field>
  </div>
)
```

### WithDescription

```jsx
() => (
  <div className="w-96">
    <Field className="gap-1">
      <Label htmlFor="room-name" className="text-label-lg">
        Room name
      </Label>
      <Input id="room-name" defaultValue="Spanish B1 · Maya" className="h-11 px-4 text-body-md md:text-body-md" />
      <FieldDescription className="text-body-sm">
        Members see this name in their Room list.
      </FieldDescription>
    </Field>
  </div>
)
```

### Invalid

```jsx
() => (
  <div className="w-96">
    <Field data-invalid className="gap-1">
      <Label htmlFor="email-taken" className="text-label-lg">
        Email
      </Label>
      <Input
        id="email-taken"
        type="email"
        aria-invalid
        defaultValue="maya@linguistix.app"
        className="h-11 px-4 text-body-md md:text-body-md"
      />
      <FieldError className="text-body-sm">An account with this email already exists.</FieldError>
    </Field>
  </div>
)
```

### Form

```jsx
() => (
  <FieldGroup className="w-96 gap-4">
    <Field className="gap-1">
      <Label htmlFor="first" className="text-label-lg">
        First name
      </Label>
      <Input id="first" placeholder="Maya" className="h-11 px-4 text-body-md md:text-body-md" />
    </Field>
    <Field className="gap-1">
      <Label htmlFor="last" className="text-label-lg">
        Last name
      </Label>
      <Input id="last" placeholder="Lindqvist" className="h-11 px-4 text-body-md md:text-body-md" />
    </Field>
  </FieldGroup>
)
```

## Related

`FieldContent`, `FieldDescription`, `FieldError`, `FieldGroup`, `FieldLabel`, `FieldLegend`, `FieldSeparator`, `FieldSet`, `FieldTitle`
