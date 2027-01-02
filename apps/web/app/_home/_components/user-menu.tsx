'use client';

import { Button } from '@/components/ui/button';
import { ThemeButton } from './theme-button';
import Link from 'next/link';
import { home } from '../content';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';

export default function UserMenu() {
  const { data } = useCurrentUser();
  if (data) {
    return <p>Profile</p>;
  }

  return (
    <nav aria-label="Primary actions" className="flex items-center gap-2">
      <ThemeButton />
      <Button
        asChild
        variant="ghost"
        className="h-9 px-2 text-label-lg text-muted-foreground sm:px-4"
      >
        <Link href="/login">{home.login}</Link>
      </Button>
      <Button asChild className="h-10 px-3 text-label-lg sm:px-6">
        <Link href="/register">{home.register}</Link>
      </Button>
    </nav>
  );
}
