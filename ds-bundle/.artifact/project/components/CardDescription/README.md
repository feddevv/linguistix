# CardDescription

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Card, CardDescription, CardHeader, CardTitle } = window.Linguistix;
```

## Props

```ts
interface CardDescriptionProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### Metadata

```jsx
() => (
  <Card className="w-96 rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]">
    <CardHeader>
      <CardTitle className="text-title-md">Conversation practice</CardTitle>
      <CardDescription className="text-body-sm tabular-nums">
        Thu, Nov 28 · 16:00 – 16:50
      </CardDescription>
    </CardHeader>
  </Card>
)
```
