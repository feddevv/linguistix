# CardAction

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Button, Card, CardAction, CardDescription, CardHeader, CardTitle, Icons } = window.Linguistix;
```

## Props

```ts
interface CardActionProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### Badge

```jsx
() => (
  <Card className="w-96 rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]">
    <CardHeader>
      <CardTitle className="text-title-md">Worksheet: subjunctive</CardTitle>
      <CardDescription className="text-body-sm">Submitted Tue, Nov 26 · 18:12</CardDescription>
      <CardAction>
        <span className="rounded-full bg-success-container px-2.5 py-0.5 text-label-md text-on-success-container">
          Submitted
        </span>
      </CardAction>
    </CardHeader>
  </Card>
)
```

### IconButton

```jsx
() => (
  <Card className="w-96 rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]">
    <CardHeader>
      <CardTitle className="text-title-md">German A1 · Lena</CardTitle>
      <CardDescription className="text-body-sm">Teacher · Owner</CardDescription>
      <CardAction>
        <Button variant="outline" size="icon-lg" aria-label="Room settings">
          <Icons.Settings aria-hidden />
        </Button>
      </CardAction>
    </CardHeader>
  </Card>
)
```
