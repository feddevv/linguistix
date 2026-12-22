# Toaster

Follow the [snapshot loading instructions](../../README.md#loading). Bind these exports before using the JSX examples.

```jsx
const { Toaster, toast } = window.Linguistix;
```

## Props

```ts
interface ToasterProps {
/** Where toasts stack. Default bottom-right. */ position?: "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"; richColors?: boolean; closeButton?: boolean; expand?: boolean; duration?: number; theme?: "light" | "dark" | "system"; className?: string;
}
```

## Examples

### Notifications

```jsx
() => {
  React.useEffect(() => {
    toast.success('Assignment submitted', { description: 'Essay: My hometown · Fri, Nov 29' });
    toast('Meet starts in 2 hours', { description: 'Conversation practice · 16:00 – 16:50' });
    toast.error('Internal server error');
  }, []);
  return <Toaster position="top-center" expand duration={1000000} />;
}
```
