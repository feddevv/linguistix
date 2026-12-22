# ToggleGroup

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Icons, ToggleGroup, ToggleGroupItem } = window.Linguistix;
```

## Props

```ts
interface ToggleGroupProps {
/** single: one item on at a time (value is a string); multiple: value is string[]. */ type: "single" | "multiple"; value?: string | string[]; defaultValue?: string | string[]; onValueChange?: (value: any) => void; variant?: "default" | "outline"; size?: "default" | "sm" | "lg"; /** Gap between items in spacing units (default 2 = 8px); 0 joins items into one segmented control. */ spacing?: number; orientation?: "horizontal" | "vertical"; disabled?: boolean; className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
```

## Examples

### RoleSelect

```jsx
() => (
  <div className="flex w-96 flex-col gap-1">
    <span id="role-label" className="text-label-lg">
      I am joining as
    </span>
    <ToggleGroup type="single" defaultValue="teacher" aria-labelledby="role-label" className="grid w-full grid-cols-2">
      <ToggleGroupItem value="teacher" className="h-11 px-4 text-label-lg">
        <Icons.GraduationCap aria-hidden /> Teacher
      </ToggleGroupItem>
      <ToggleGroupItem value="student" className="h-11 px-4 text-label-lg">
        <Icons.User aria-hidden /> Student
      </ToggleGroupItem>
    </ToggleGroup>
  </div>
)
```

### Segmented

```jsx
() => (
  <ToggleGroup type="single" variant="outline" spacing={0} defaultValue="week" aria-label="Range">
    <ToggleGroupItem value="day">Day</ToggleGroupItem>
    <ToggleGroupItem value="week">Week</ToggleGroupItem>
    <ToggleGroupItem value="month">Month</ToggleGroupItem>
  </ToggleGroup>
)
```

### Multiple

```jsx
() => (
  <ToggleGroup type="multiple" variant="outline" defaultValue={['lessons', 'meets']} aria-label="Show">
    <ToggleGroupItem value="lessons">
      <Icons.BookOpen aria-hidden /> Lessons
    </ToggleGroupItem>
    <ToggleGroupItem value="meets">
      <Icons.Video aria-hidden /> Meets
    </ToggleGroupItem>
    <ToggleGroupItem value="assignments">
      <Icons.FileText aria-hidden /> Assignments
    </ToggleGroupItem>
  </ToggleGroup>
)
```

## Related

`ToggleGroupItem`
