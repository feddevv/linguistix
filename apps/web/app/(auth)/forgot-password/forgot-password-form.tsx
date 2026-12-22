'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { forgotPasswordSchema, type ForgotPasswordInput } from '@repo/shared';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/axios';
import { isErrorResponse } from '@/lib/errors';
import { EmailField } from '../email-field';
import { PasswordRecoveryCard } from '../password-recovery-card';
import { useEmailCooldown } from '../use-email-cooldown';

export default function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string>();
  const { secondsLeft, startCooldown } = useEmailCooldown();
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  const { mutate, isPending } = useMutation({
    mutationFn: async (input: ForgotPasswordInput) => {
      await api.post('/api/auth/forgot-password', input);
    },
    onSuccess: (_, { email }) => {
      if (sentTo) toast.success('Check your inbox for a new reset link.');
      setSentTo(email);
      startCooldown();
    },
    onError: (error, { email }) => {
      const data = isAxiosError(error) ? error.response?.data : undefined;
      if (isErrorResponse(data)) {
        if (data.errorCode === 'COOLDOWN' && 'retryAfter' in data) {
          setSentTo(email);
          startCooldown(Number(data.retryAfter));
          return;
        }
        if (data.errorCode === 'REQUEST_LIMIT') {
          toast.error('Too many requests. Please try again later.');
          return;
        }
      }
      toast.error('Could not request a reset link. Please try again.');
    },
  });

  if (sentTo) {
    return (
      <PasswordRecoveryCard
        heading="Check your inbox"
        description="If this email belongs to a verified account, we’ll send a password reset link."
      >
        <p role="status" className="text-center text-body-md wrap-anywhere">
          {sentTo}
        </p>
        <p className="text-center text-body-sm text-muted-foreground">
          The link expires in 15 minutes. If you don’t see it, check your spam folder.
        </p>
        <Button
          className="h-10 w-full text-label-lg"
          disabled={isPending || secondsLeft > 0}
          onClick={() => mutate({ email: sentTo })}
        >
          {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : isPending ? 'Sending…' : 'Resend email'}
        </Button>
        <Button
          variant="outline"
          className="h-10 w-full text-label-lg"
          disabled={isPending}
          onClick={() => setSentTo(undefined)}
        >
          Use a different email
        </Button>
      </PasswordRecoveryCard>
    );
  }

  return (
    <PasswordRecoveryCard
      heading="Reset your password"
      description="Enter the email associated with your account and we'll send you a reset link."
    >
      <form
        method="post"
        noValidate
        onSubmit={handleSubmit((input) => mutate(input))}
        className="flex flex-col gap-4"
      >
        <EmailField
          id="recovery-email"
          aria-invalid={!!errors.email}
          {...register('email')}
          errors={errors.email}
          placeholder="elena@linguistix.app"
          readOnly={isPending}
        />
        <Button type="submit" disabled={isPending} className="mt-1 h-10 w-full text-label-lg">
          {isPending ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
    </PasswordRecoveryCard>
  );
}
