# CardTitle

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Card, CardHeader, CardTitle } = window.Linguistix;
```

## Props

```ts
interface CardTitleProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### Default

```jsx
() => (
  <Card className="w-80 rounded-xl shadow-none ring-border">
    <CardHeader>
      <CardTitle>Past tenses review</CardTitle>
    </CardHeader>
  </Card>
)
```

### TitleLg

```jsx
() => (
  <Card className="w-96 rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]">
    <CardHeader>
      <CardTitle className="text-title-lg font-bold">Spanish B1 · Maya Lindqvist</CardTitle>
    </CardHeader>
  </Card>
)
```
