# CardHeader

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Card, CardAction, CardDescription, CardHeader, CardTitle } = window.Linguistix;
```

## Props

```ts
interface CardHeaderProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### TitleAndDescription

```jsx
() => (
  <Card className="w-96 rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]">
    <CardHeader>
      <CardTitle className="text-title-lg font-bold">French A2 · Tom Becker</CardTitle>
      <CardDescription className="text-body-sm">Room · 2 members</CardDescription>
    </CardHeader>
  </Card>
)
```

### WithAction

```jsx
() => (
  <Card className="w-96 rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]">
    <CardHeader>
      <CardTitle className="text-title-lg font-bold">Reading: Le Petit Prince</CardTitle>
      <CardDescription className="text-body-sm tabular-nums">Lesson · 45 min</CardDescription>
      <CardAction>
        <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-label-md text-secondary-foreground">
          Reviewed
        </span>
      </CardAction>
    </CardHeader>
  </Card>
)
```
