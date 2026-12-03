'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff } from 'lucide-react';
import React, { useState } from 'react';

type PasswordInputProps = React.ComponentPropsWithoutRef<'input'>;

export default function PasswordField(props: PasswordInputProps) {
  const [isShown, setIsShown] = useState<boolean>(false);

  return (
    <div className="relative flex items-center">
      <Input
        {...props}
        type={!isShown ? 'password' : 'text'}
        className="h-11 pr-10 pl-4 text-body-md md:text-body-md"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={!isShown ? 'Show password' : 'Hide password'}
        aria-pressed={isShown}
        className="absolute right-2 text-muted-foreground hover:bg-transparent hover:text-foreground"
        onClick={() => setIsShown((prev) => !prev)}
      >
        {!isShown ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
      </Button>
    </div>
  );
}
