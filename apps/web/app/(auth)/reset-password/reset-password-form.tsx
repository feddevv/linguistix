'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { resetPasswordSchema, type ResetPasswordInput } from '@repo/shared';
import { Button } from '@/components/ui/button';
import { Field, FieldError } from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/axios';
import { isErrorResponse } from '@/lib/errors';
import { PasswordField } from '../password-field';
import { PasswordRecoveryCard } from '../password-recovery-card';
import InvalidLinkCard from './invalid-link-card';

export default function ResetPasswordForm({ verificationToken }: { verificationToken: string }) {
  const router = useRouter();
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { verificationToken },
  });

  const { mutate, isPending, isSuccess, error } = useMutation({
    gcTime: 0,
    mutationFn: async (input: ResetPasswordInput) => {
      await api.post('/api/auth/reset-password', input);
    },
    onSuccess: () => {
      toast.success('Password updated. Log in with your new password.');
      router.replace('/login');
    },
  });

  const data = isAxiosError(error) ? error.response?.data : undefined;
  const errorCode = isErrorResponse(data) ? data.errorCode : undefined;
  if (errorCode === 'INVALID_VERIFICATION_TOKEN') return <InvalidLinkCard />;

  return (
    <PasswordRecoveryCard
      heading="Set a new password"
      description="Choose a strong password for your Linguistix account."
    >
      <form
        method="post"
        noValidate
        onSubmit={handleSubmit((input) => mutate(input))}
        className="flex flex-col gap-4"
      >
        <Field className="gap-1">
          <Label htmlFor="new-password" className="text-label-lg">
            New password
          </Label>
          <PasswordField
            {...register('newPassword')}
            id="new-password"
            autoComplete="new-password"
            placeholder="Enter new password (6+ characters)"
            aria-invalid={!!errors.newPassword}
          />
          <FieldError errors={[errors.newPassword]} />
        </Field>

        <Field className="gap-1">
          <Label htmlFor="confirm-password" className="text-label-lg">
            Confirm password
          </Label>
          <PasswordField
            {...register('confirmPassword')}
            id="confirm-password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            aria-invalid={!!errors.confirmPassword}
          />
          <FieldError errors={[errors.confirmPassword]} />
        </Field>

        {error && (
          <FieldError>
            {errorCode === 'REQUEST_LIMIT'
              ? 'Too many attempts. Please try again later.'
              : 'Could not update your password. Please try again.'}
          </FieldError>
        )}
        <Button
          type="submit"
          disabled={isPending || isSuccess}
          className="mt-1 h-10 w-full text-label-lg"
        >
          {isPending ? 'Updating…' : 'Update password'}
        </Button>
      </form>
    </PasswordRecoveryCard>
  );
}
