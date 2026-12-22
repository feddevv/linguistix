# CardContent

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Card, CardContent, CardHeader, CardTitle } = window.Linguistix;
```

## Props

```ts
interface CardContentProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### ListInside

```jsx
() => (
  <Card className="w-96 rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]">
    <CardHeader>
      <CardTitle className="text-title-lg font-bold">This week</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="divide-y divide-border rounded-lg border border-border bg-muted">
        {[
          ['Conversation practice', 'Thu, Nov 28 · 16:00'],
          ['Grammar: ser vs estar', 'Fri, Nov 29 · 10:00'],
          ['Listening quiz', 'Mon, Dec 2 · 18:30'],
        ].map(([title, when]) => (
          <div key={title} className="flex items-center justify-between gap-4 p-4">
            <span className="text-title-md">{title}</span>
            <span className="text-body-sm tabular-nums text-muted-foreground">{when}</span>
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
)
```
