'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { LoginInput, LoginResponseDTO, loginSchema } from '@repo/shared';
import { Button } from '@/components/ui/button';
import { Field, FieldError } from '@/components/ui/field';
import { Label } from '@/components/ui/label';
import { currentUserQueryOptions } from '@/features/auth/config/queries';
import { api } from '@/lib/axios';
import { isErrorResponse } from '@/lib/errors';
import { EmailField } from '../email-field';
import { PasswordField } from '../password-field';

export default function LoginForm() {
  const {
    handleSubmit,
    register,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: LoginInput) => {
      const response = await api.post<LoginResponseDTO>('/api/auth/login', data);

      return response.data;
    },
    onError: (error: AxiosError | Error) => {
      if (error instanceof AxiosError && error.response && isErrorResponse(error.response.data)) {
        const { errorCode, message } = error.response.data;

        if (errorCode === 'INVALID_CREDENTIALS') {
          return setError('root', {
            message: message || 'Email or password is incorrect',
            type: 'server',
          });
        }

        return toast.error(message || 'Internal server error');
      }

      toast.error('Internal server error');
    },
    onSuccess: (data) => {
      const { user } = data;
      queryClient.setQueryData(currentUserQueryOptions.queryKey, data);
      if (!user.isVerified) {
        return router.replace(`/verify-email?email=${encodeURIComponent(user.email)}`);
      }

      router.replace('/');
    },
  });

  return (
    <form onSubmit={handleSubmit((data) => mutate(data))} className="flex flex-col gap-4">
      <EmailField id="email" errors={errors.email} {...register('email')} />

      <Field>
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="password" className="text-label-lg">
            Password
          </Label>
          <Link
            href="/forgot-password"
            className={`text-label-md text-primary hover:underline focus-ring`}
          >
            Forgot password?
          </Link>
        </div>
        <PasswordField
          {...register('password')}
          id="password"
          autoComplete="current-password"
          placeholder="Enter your password"
        />
        <FieldError errors={[errors.password]} />
      </Field>

      <FieldError errors={[errors.root]} />

      <Button
        type="submit"
        className="mt-1 h-10 w-full text-label-lg text-primary-foreground"
        disabled={isPending}
      >
        Sign in
      </Button>
    </form>
  );
}
