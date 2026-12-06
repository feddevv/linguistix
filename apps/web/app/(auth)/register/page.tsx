'use client';

import Image from 'next/image';
import Link from 'next/link';

import { GoogleIcon } from '@/components/icons/google-icon';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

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

function isErrorResponse(data: unknown): data is ErrorResponse {
  return data !== null && data !== undefined && typeof data === 'object' && 'errorCode' in data;
}

export default function RegisterPage() {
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
    onSuccess: () => {
      router.replace('/login');
    },
  });

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <Link href="/" aria-label="Linguistix home" className={`mb-1 focus-ring`}>
          <Image src="/logo.svg" alt="" width={40} height={40} className="size-10" priority />
        </Link>
        <h1 className="font-heading text-headline-md text-balance">
          Create your Linguistix account
        </h1>
        <p className="text-body-md text-pretty text-muted-foreground">
          Start organizing your lessons, meets, and assignments in one place.
        </p>
      </div>

      <Card className="rounded-xl py-6 shadow-none ring-border [--card-spacing:--spacing(6)]">
        <CardContent className="flex flex-col gap-6">
          <Button variant="outline" type="button" className="h-10 w-full gap-2 text-label-lg">
            <GoogleIcon className="size-4" />
            Continue with Google
          </Button>

          <div className="flex items-center gap-2">
            <Separator className="flex-1" />
            <span className="text-label-md text-muted-foreground">or</span>
            <Separator className="flex-1" />
          </div>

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
        </CardContent>
      </Card>

      <p className="text-center text-body-md text-muted-foreground">
        Already have an account?{' '}
        <Link
          href="/login"
          className={`ml-1 text-label-lg text-primary hover:underline focus-ring`}
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
