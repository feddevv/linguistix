import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye } from 'lucide-react';
import React from 'react';

type PasswordInputProps = React.ComponentPropsWithoutRef<'input'>;

export default function PasswordField(props: PasswordInputProps) {
  return (
    <div className="relative flex items-center">
      <Input
        {...props}
        required
        type="password"
        className="h-11 pr-10 pl-4 text-body-md md:text-body-md"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Show password"
        className="absolute right-2 text-muted-foreground hover:bg-transparent hover:text-foreground"
      >
        <Eye className="size-4" />
      </Button>
    </div>
  );
}
