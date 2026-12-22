'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@repo/shared';
import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmailField } from '../email-field';
import { useResendVerification } from './use-resend-verification';

const schema = loginSchema.pick({ email: true });

export default function InvalidLinkCard() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  const { resend, resendBlocked, secondsLeft } = useResendVerification();

  const submit = handleSubmit(({ email }) => {
    if (resendBlocked) return;
    resend(email, {
      onSuccess: () => router.replace(`/verify-email?email=${encodeURIComponent(email)}`),
    });
  });

  return (
    <Card className="w-full max-w-md rounded-xl shadow-none ring-border [--card-spacing:--spacing(8)]">
      <CardContent className="flex flex-col gap-6">
        <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <TriangleAlert className="size-6" aria-hidden />
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-headline-md text-balance">
            This link is no longer valid
          </h1>
          <p className="text-body-md text-pretty text-muted-foreground">
            The link may have expired or already been used. Enter your email to request a new link,
            or log in if you’ve already verified your email.
          </p>
        </div>
        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
          <EmailField {...register('email')} errors={errors.email} />
          <Button type="submit" disabled={resendBlocked} className="mt-3 h-10 w-full text-label-lg">
            Send new link
          </Button>
          {secondsLeft > 0 && (
            <p className="text-center text-body-sm text-muted-foreground">
              You can request another email in {secondsLeft}s.
            </p>
          )}
          <Button asChild variant="outline" className="h-10 w-full text-label-lg">
            <Link href="/login">Back to Log in</Link>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
