'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { home } from '../content';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';

export function GuestOnly({ children }: { children: ReactNode }) {
  const { data, isSuccess } = useCurrentUser();
  return isSuccess && data === null ? children : null;
}

export default function UserMenu() {
  const { data, isPending, isError, refetch } = useCurrentUser();
  if (isPending) return null;
  if (isError) {
    return (
      <Button variant="ghost" className="h-10 text-label-lg" onClick={() => void refetch()}>
        Retry session check
      </Button>
    );
  }
  if (data) return <p>Profile</p>;

  return (
    <>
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
    </>
  );
}
