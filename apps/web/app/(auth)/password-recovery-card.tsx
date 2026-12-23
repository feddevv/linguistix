import Image from 'next/image';
import Link from 'next/link';

import type { ReactNode } from 'react';

import { Card, CardContent } from '@/components/ui/card';

interface PasswordRecoveryCardProps {
  readonly heading: string;
  readonly description: string;
  readonly children: ReactNode;
}

export function PasswordRecoveryCard({
  heading,
  description,
  children,
}: PasswordRecoveryCardProps) {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <Link href="/" aria-label="Linguistix home" className="mb-1 focus-ring">
          <Image src="/logo.svg" alt="" width={40} height={40} className="size-10" priority />
        </Link>
        <h1 className="font-heading text-headline-md text-balance">{heading}</h1>
        <p className="text-body-md text-pretty text-muted-foreground">{description}</p>
      </div>

      <Card className="rounded-xl py-6 shadow-none ring-border [--card-spacing:--spacing(6)]">
        <CardContent className="flex flex-col gap-4">{children}</CardContent>
      </Card>

      <p className="text-center text-body-md text-muted-foreground">
        Remembered your password?{' '}
        <Link
          href="/login"
          className="ml-1 text-label-lg whitespace-nowrap text-primary hover:underline focus-ring"
        >
          Back to Log in
        </Link>
      </p>
    </div>
  );
}
