'use client';

import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { Info, Mail, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { api } from '@/lib/axios';
import { isErrorResponse } from '@/lib/errors';
import { cn } from '@/lib/utils';

const RESEND_COOLDOWN_SECONDS = 60;

type VerifyEmailCardProps = {
  variant: 'check-inbox' | 'expired';
  email: string;
};

const content = {
  'check-inbox': {
    Icon: Mail,
    iconClassName: 'bg-secondary text-primary',
    title: 'Check your inbox',
    resendLabel: 'Resend email',
    footer: { text: 'Wrong address?', label: 'Register again', href: '/register' },
  },
  expired: {
    Icon: TriangleAlert,
    iconClassName: 'bg-destructive/10 text-destructive',
    title: 'This link has expired',
    resendLabel: 'Send new link',
    footer: { text: 'Already verified?', label: 'Log in', href: '/login' },
  },
} as const;

export default function VerifyEmailCard({ variant, email }: VerifyEmailCardProps) {
  const { Icon, iconClassName, title, resendLabel, footer } = content[variant];

  const [secondsLeft, setSecondsLeft] = useState(
    variant === 'check-inbox' ? RESEND_COOLDOWN_SECONDS : 0,
  );

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      await api.post('/api/auth/resend-verification', { email });
    },
    onSuccess: () => {
      setSecondsLeft(RESEND_COOLDOWN_SECONDS);
      toast.success('Verification email sent');
    },
    onError: (error: AxiosError | Error) => {
      const data = error instanceof AxiosError ? error.response?.data : undefined;

      if (!isErrorResponse(data)) {
        toast.error('Something went wrong. Please try again.');
        return;
      }

      if (data.errorCode === 'COOLDOWN' && 'retryAfter' in data) {
        const retryAfter = Number(data.retryAfter);
        if (retryAfter > 0) setSecondsLeft(retryAfter);
      }

      toast.error(data.message ?? 'Something went wrong. Please try again.');
    },
  });

  const resendBlocked = isPending || secondsLeft > 0;

  const resendButton = (
    <Button
      type="button"
      variant={variant === 'check-inbox' ? 'outline' : 'default'}
      className="h-10 w-full text-label-lg aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      aria-disabled={resendBlocked}
      onClick={() => {
        if (!resendBlocked) mutate();
      }}
    >
      {resendLabel}
    </Button>
  );

  const userEmail = <strong className="font-semibold text-foreground">{email}</strong>;

  return (
    <Card className="w-full max-w-md rounded-xl shadow-none ring-border [--card-spacing:--spacing(8)]">
      <CardContent className="flex flex-col gap-6">
        <div className={cn('flex size-12 items-center justify-center rounded-full', iconClassName)}>
          <Icon className="size-6" aria-hidden />
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-headline-md text-balance">{title}</h1>
          <p className="text-body-md text-pretty text-muted-foreground">
            {variant === 'check-inbox' ? (
              <>
                We sent a verification link to {userEmail}. Open it to activate your account, then
                log in.
              </>
            ) : (
              <>
                Verification links work for 15 minutes. Request a new one and we&apos;ll send it to{' '}
                {userEmail}.
              </>
            )}
          </p>
        </div>

        {variant === 'check-inbox' && (
          <div className="flex items-start gap-3 rounded-lg border bg-muted px-4 py-3 text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p className="text-body-sm">
              The link works for 15 minutes. Can&apos;t find it? Check your spam folder.
            </p>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {variant === 'check-inbox' ? (
            <>
              <Button asChild className="h-10 w-full text-label-lg">
                <Link href="/login">Go to Log in</Link>
              </Button>
              {resendButton}
            </>
          ) : (
            <>
              {resendButton}
              <Button asChild variant="outline" className="h-10 w-full text-label-lg">
                <Link href="/login">Back to Log in</Link>
              </Button>
            </>
          )}

          <p className="min-h-5 text-center text-body-sm text-muted-foreground">
            {secondsLeft > 0 && `You can request another email in ${secondsLeft}s.`}
          </p>
        </div>
      </CardContent>

      <CardFooter className="bg-transparent py-4 text-body-sm text-muted-foreground">
        {footer.text}
        <Link
          href={footer.href}
          className="ml-1 text-label-md text-primary hover:underline focus-ring"
        >
          {footer.label}
        </Link>
      </CardFooter>
    </Card>
  );
}
