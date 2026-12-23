import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { GoogleIcon } from '@/components/icons/google-icon';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import LoginForm from './login-form';

export const metadata: Metadata = {
  title: 'Sign In',
};

export default function LoginPage() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <Link href="/" aria-label="Linguistix home" className={`mb-1 focus-ring`}>
          <Image src="/logo.svg" alt="" width={40} height={40} className="size-10" priority />
        </Link>
        <h1 className="font-heading text-headline-md text-balance">Sign in to Linguistix</h1>
        <p className="text-body-md text-pretty text-muted-foreground">
          Enter your details to access your Rooms and lessons.
        </p>
      </div>

      <Card className="rounded-xl py-6 shadow-none ring-border [--card-spacing:--spacing(6)]">
        <CardContent className="flex flex-col gap-6">
          <Button
            asChild
            variant="outline"
            type="button"
            className="h-10 w-full gap-2 text-label-lg"
          >
            <Link href={process.env.NEXT_PUBLIC_BACKEND_URL! + '/api/auth/google'}>
              <GoogleIcon className="size-4" />
              Continue with Google
            </Link>
          </Button>

          <div className="flex items-center gap-2">
            <Separator className="flex-1" />
            <span className="text-label-md text-muted-foreground">or</span>
            <Separator className="flex-1" />
          </div>

          <LoginForm />
        </CardContent>
      </Card>

      <p className="text-center text-body-md text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          href="/register"
          className={`ml-1 text-label-lg text-primary hover:underline focus-ring`}
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
