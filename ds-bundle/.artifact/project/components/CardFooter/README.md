# CardFooter

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Button, Card, CardContent, CardFooter, CardHeader, CardTitle } = window.Linguistix;
```

## Props

```ts
interface CardFooterProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
```

## Examples

### ActionFooter

```jsx
() => (
  <Card className="w-96 rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]">
    <CardHeader>
      <CardTitle className="text-title-lg font-bold">Invite a student</CardTitle>
    </CardHeader>
    <CardContent className="text-body-md text-muted-foreground">
      Members can see lessons, join Meets and submit assignments in this Room.
    </CardContent>
    <CardFooter className="justify-end gap-2">
      <Button variant="ghost" className="h-10 px-6 text-label-lg">
        Cancel
      </Button>
      <Button className="h-10 px-6 text-label-lg">Send Invite</Button>
    </CardFooter>
  </Card>
)
```
