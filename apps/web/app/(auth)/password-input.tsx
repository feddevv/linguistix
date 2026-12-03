import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye } from 'lucide-react';
import Link from 'next/link';

interface PasswordInputProps {
  label: string;
  id: string;
  name: string;
  type?: 'login' | 'register';
}

export default function PasswordInput({ id, label, name, type = 'register' }: PasswordInputProps) {
  return (
    <div className="flex flex-col gap-1">
      {type === 'login' ? (
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="password" className="text-label-lg">
            Password
          </Label>
          <Link href="#forgot-password" className={`text-label-md text-primary hover:underline`}>
            Forgot password?
          </Link>
        </div>
      ) : (
        <Label htmlFor={id} className="text-label-lg">
          {label}
        </Label>
      )}

      <div className="relative flex items-center">
        <Input
          id={id}
          name={name}
          type="password"
          autoComplete="new-password"
          required
          placeholder="Enter your password"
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
    </div>
  );
}
