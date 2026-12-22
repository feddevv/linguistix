# Card

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Icons } = window.Linguistix;
```

## Props

```ts
interface CardProps {
  /** Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or  */
  ref?: React.Ref;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  size?: "default" | "sm";
}
```

## Examples

### Outlined

```jsx
() => (
  <Card className="rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]">
    <CardHeader>
      <CardTitle className="text-title-lg font-bold">Spanish B1 · Maya Lindqvist</CardTitle>
      <CardDescription className="text-body-sm">3 active assignments · 12 lessons</CardDescription>
    </CardHeader>
    <CardContent className="text-body-md text-muted-foreground">
      Past tenses review, with a short reading on Madrid neighbourhoods before Thursday.
    </CardContent>
  </Card>
)
```

### Filled

```jsx
() => (
  <Card className={`rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)] bg-muted`}>
    <CardHeader>
      <span className="text-label-md text-primary">Next Upcoming Meet</span>
      <CardTitle className="text-title-lg font-bold">Conversation practice</CardTitle>
      <CardDescription className="text-body-sm tabular-nums">
        Thu, Nov 28 · 16:00 – 16:50
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Button className="h-10 gap-2 px-6 text-label-lg">
        <Icons.Video aria-hidden />
        Join Meet
      </Button>
    </CardContent>
  </Card>
)
```

### WithActionAndFooter

```jsx
() => (
  <Card className="rounded-xl shadow-none ring-border [--card-spacing:--spacing(6)]">
    <CardHeader>
      <CardTitle className="text-title-lg font-bold">Essay: My hometown</CardTitle>
      <CardDescription className="text-body-sm tabular-nums">Due Fri, Nov 29 · 23:59</CardDescription>
      <CardAction>
        <span className="rounded-full bg-warning-container px-2.5 py-0.5 text-label-md text-on-warning-container">
          Due Tomorrow
        </span>
      </CardAction>
    </CardHeader>
    <CardContent className="text-body-md text-muted-foreground">
      Write 250 words describing where you grew up. Use at least five past-tense verbs.
    </CardContent>
    <CardFooter className="justify-end gap-2 bg-background">
      <Button variant="outline" className="h-10 px-6 text-label-lg">
        View brief
      </Button>
      <Button className="h-10 px-6 text-label-lg">Submit</Button>
    </CardFooter>
  </Card>
)
```

### Small

```jsx
() => (
  <Card size="sm" className="w-72 rounded-xl shadow-none ring-border">
    <CardHeader>
      <CardTitle>Vocabulary: travel</CardTitle>
      <CardDescription>Lesson · 25 min</CardDescription>
    </CardHeader>
  </Card>
)
```

## Related

`CardAction`, `CardContent`, `CardDescription`, `CardFooter`, `CardHeader`, `CardTitle`
