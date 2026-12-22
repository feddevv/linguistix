'use client';

import { Info, Mail } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useResendVerification } from './use-resend-verification';

type CheckInboxCardProps = {
  email: string;
  initialCooldown: number;
};

export default function CheckInboxCard({ email, initialCooldown }: CheckInboxCardProps) {
  const { resend, resendBlocked, secondsLeft } = useResendVerification(initialCooldown);
  const userEmail = (
    <strong className="font-semibold text-foreground wrap-anywhere">{email}</strong>
  );

  return (
    <Card className="w-full max-w-md rounded-xl shadow-none ring-border [--card-spacing:--spacing(8)]">
      <CardContent className="flex flex-col gap-6">
        <div className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
          <Mail className="size-6" aria-hidden />
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-headline-md text-balance">Check your inbox</h1>
          <p className="text-body-md text-pretty text-muted-foreground">
            If {userEmail} needs verification, we’ll send a link to that address. Open it to
            activate your account, then log in.
          </p>
        </div>
        <div className="flex items-start gap-3 rounded-lg border bg-muted px-4 py-3 text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p className="text-body-sm">
            The link works for 15 minutes. Can&apos;t find it? Check your spam folder.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Button asChild className="h-10 w-full text-label-lg">
            <Link href="/login">Go to Log in</Link>
          </Button>
          <Button
            variant="outline"
            className="h-10 w-full text-label-lg"
            disabled={resendBlocked}
            onClick={() => resend(email)}
          >
            Resend email
          </Button>
          <p className="min-h-5 text-center text-body-sm text-muted-foreground">
            {secondsLeft > 0 && `You can request another email in ${secondsLeft}s.`}
          </p>
        </div>
      </CardContent>

      <CardFooter className="bg-transparent py-4 text-body-sm text-muted-foreground">
        Wrong address?
        <Link
          href="/register"
          className="ml-1 text-label-md text-primary hover:underline focus-ring"
        >
          Register again
        </Link>
      </CardFooter>
    </Card>
  );
}
