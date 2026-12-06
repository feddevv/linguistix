import { Info, Mail, TriangleAlert } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type VerifyEmailCardProps = {
  /** `check-inbox`: shown after registering. `expired`: shown after opening a stale link. */
  variant: 'check-inbox' | 'expired';
  email: string;
};

const content = {
  'check-inbox': {
    Icon: Mail,
    iconClassName: 'bg-secondary text-primary',
    title: 'Check your inbox',
    primary: { label: 'Go to Log in', href: '/login' },
    secondaryLabel: 'Resend email',
    footer: { text: 'Wrong address?', label: 'Register again', href: '/register' },
  },
  expired: {
    Icon: TriangleAlert,
    iconClassName: 'bg-destructive/10 text-destructive',
    title: 'This link has expired',
    primary: null,
    secondaryLabel: 'Send new link',
    footer: { text: 'Already verified?', label: 'Log in', href: '/login' },
  },
} as const;

export function VerifyEmailCard({ variant, email }: VerifyEmailCardProps) {
  const { Icon, iconClassName, title, primary, secondaryLabel, footer } = content[variant];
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
          {primary ? (
            <>
              <Button asChild className="h-10 w-full text-label-lg">
                <Link href={primary.href}>{primary.label}</Link>
              </Button>
              <Button type="button" variant="outline" className="h-10 w-full text-label-lg">
                {secondaryLabel}
              </Button>
            </>
          ) : (
            <>
              <Button type="button" className="h-10 w-full text-label-lg">
                {secondaryLabel}
              </Button>
              <Button asChild variant="outline" className="h-10 w-full text-label-lg">
                <Link href="/login">Back to Log in</Link>
              </Button>
            </>
          )}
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
