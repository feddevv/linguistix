'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { RoleSelect } from './role-select';
import { EmailField } from '../email-field';
import { PasswordField } from '../password-field';
import { Field, FieldError } from '@/components/ui/field';

import { RegisterInput, RegisterResponseDTO, registerSchema, ErrorResponse } from '@repo/shared';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

function isErrorResponse(data: unknown): data is ErrorResponse {
  return data !== null && data !== undefined && typeof data === 'object' && 'errorCode' in data;
}

export default function RegisterForm() {
  const {
    handleSubmit,
    register,
    setError,
    formState: { errors },
    control,
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });
  const router = useRouter();

  const { mutate, isPending } = useMutation({
    mutationFn: async (data: RegisterInput) => {
      const response = await api.post<RegisterResponseDTO>('/api/auth/register', data);

      return response.data;
    },
    onError: (error: AxiosError | Error) => {
      if (error instanceof AxiosError && error.response && isErrorResponse(error.response.data)) {
        if (error.response.data.errorCode === 'EMAIL_IN_USE') {
          return setError('email', { message: error.response.data.message, type: 'server' });
        } else return toast.error(error.response.data.message || 'Internal server error');
      }

      toast.error('Internal server error');
    },
    onSuccess: (data) => {
      router.push(`/verify-email?email=${encodeURIComponent(data.user.email)}`);
    },
  });
  return (
    <form onSubmit={handleSubmit((data) => mutate(data))} className="flex flex-col gap-4">
      <RoleSelect errors={errors.role} control={control} />

      <Field>
        <Label htmlFor="firstname" className="text-label-lg">
          First name
        </Label>
        <Input
          {...register('firstName')}
          id="firstname"
          type="text"
          autoComplete="given-name"
          placeholder="Maya"
          className="h-11 px-4 text-body-md md:text-body-md"
        />
        <FieldError errors={[errors.firstName]} />
      </Field>

      <Field className="flex flex-col gap-1">
        <Label htmlFor="lastname" className="text-label-lg">
          Last name
        </Label>
        <Input
          {...register('lastName')}
          id="lastname"
          type="text"
          autoComplete="family-name"
          placeholder="Lindqvist"
          className="h-11 px-4 text-body-md md:text-body-md"
        />
        <FieldError errors={[errors.lastName]} />
      </Field>

      <EmailField id="email" errors={errors.email} {...register('email')} />

      <Field>
        <Label className="text-label-lg" htmlFor="password">
          Password
        </Label>
        <PasswordField
          {...register('password')}
          id="password"
          autoComplete="new-password"
          placeholder="Enter your password"
        />
        <FieldError errors={[errors.password]} />
      </Field>

      <Field>
        <Label className="text-label-lg" htmlFor="confirm-password">
          Confirm password
        </Label>
        <PasswordField
          {...register('confirmPassword')}
          id="confirm-password"
          autoComplete="new-password"
          placeholder="Confirm your password"
        />
        <FieldError errors={[errors.confirmPassword]} />
      </Field>

      <Button
        type="submit"
        className="mt-1 h-10 w-full text-label-lg text-primary-foreground"
        disabled={isPending}
      >
        Sign up
      </Button>
    </form>
  );
}
