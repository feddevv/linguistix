import { CircleCheck, TriangleAlert } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const results = {
  success: {
    title: 'Email verified',
    message: 'Your email is verified. You can now log in to your account.',
  },
  'already-verified': {
    title: 'Email already verified',
    message: 'You’ve already verified this email. Log in to continue.',
  },
  error: {
    title: 'Something went wrong',
    message:
      'We couldn’t verify your email. Try opening the link again later. If it’s no longer valid, you can request a new one.',
  },
};

export default function VerificationResultCard({ variant }: { variant: keyof typeof results }) {
  const { title, message } = results[variant];
  const failed = variant === 'error';
  const Icon = failed ? TriangleAlert : CircleCheck;
  return (
    <Card className="w-full max-w-md rounded-xl shadow-none ring-border [--card-spacing:--spacing(8)]">
      <CardContent className="flex flex-col gap-6">
        <div
          className={cn(
            'flex size-12 items-center justify-center rounded-full',
            failed ? 'bg-destructive/10 text-destructive' : 'bg-secondary text-primary',
          )}
        >
          <Icon className="size-6" aria-hidden />
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-headline-md text-balance">{title}</h1>
          <p className="text-body-md text-pretty text-muted-foreground">{message}</p>
        </div>
        <Button asChild className="h-10 w-full text-label-lg">
          <Link href="/login">{failed ? 'Back to Log in' : 'Log in'}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
