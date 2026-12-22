# Input

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Input } = window.Linguistix;
```

## Props

```ts
interface InputProps {
type?: string; placeholder?: string; value?: string; defaultValue?: string; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; name?: string; id?: string; disabled?: boolean; required?: boolean; autoComplete?: string; /** true renders the destructive border + ring. */ "aria-invalid"?: boolean; "aria-describedby"?: string; className?: string; style?: React.CSSProperties;
}
```

## Examples

### Default

```jsx
() => (
  <div className="w-80">
    <Input aria-label="Email" type="email" placeholder="maya@linguistix.app" className="h-11 px-4 text-body-md md:text-body-md" />
  </div>
)
```

### Filled

```jsx
() => (
  <div className="w-80">
    <Input aria-label="Room name" defaultValue="Spanish B1 · Maya" className="h-11 px-4 text-body-md md:text-body-md" />
  </div>
)
```

### Invalid

```jsx
() => (
  <div className="w-80">
    <Input aria-label="Email" aria-invalid defaultValue="maya@linguistix" className="h-11 px-4 text-body-md md:text-body-md" />
  </div>
)
```

### Disabled

```jsx
() => (
  <div className="w-80">
    <Input aria-label="Email" disabled defaultValue="maya@linguistix.app" className="h-11 px-4 text-body-md md:text-body-md" />
  </div>
)
```
