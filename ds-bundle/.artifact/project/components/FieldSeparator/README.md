# FieldSeparator

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { FieldSeparator } = window.Linguistix;
```

## Props

```ts
interface FieldSeparatorProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### WithText

```jsx
() => (
  <div className="w-80 py-2">
    <FieldSeparator>or</FieldSeparator>
  </div>
)
```

### Plain

```jsx
() => (
  <div className="w-80 py-2">
    <FieldSeparator />
  </div>
)
```
