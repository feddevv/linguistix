# Label

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Input, Label } = window.Linguistix;
```

## Props

```ts
interface LabelProps {
/** id of the control this labels. */ htmlFor?: string; className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
```

## Examples

### WithInput

```jsx
() => (
  <div className="flex w-80 flex-col gap-1">
    <Label htmlFor="first-name" className="text-label-lg">
      First name
    </Label>
    <Input id="first-name" placeholder="Maya" className="h-11 px-4 text-body-md md:text-body-md" />
  </div>
)
```

### Inline

```jsx
() => (
  <div className="flex w-80 items-center justify-between gap-2">
    <Label htmlFor="pw" className="text-label-lg">
      Password
    </Label>
    <a href="#forgot" className="text-label-md text-primary hover:underline">
      Forgot password?
    </a>
  </div>
)
```
