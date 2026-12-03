import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { GoogleIcon } from '@/components/icons/google-icon';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import EmailInput from '../email-input';
import PasswordInput from '../password-input';

export const metadata: Metadata = {
  title: 'Log in',
};

const focusRing =
  'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-8">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Link href="/" aria-label="Linguistix home" className={`mb-1 ${focusRing}`}>
            <Image src="/logo.svg" alt="" width={40} height={40} className="size-10" priority />
          </Link>
          <h1 className="font-heading text-headline-md text-balance">Log in to Linguistix</h1>
          <p className="text-body-md text-pretty text-muted-foreground">
            Enter your details to access your Rooms and lessons.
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

            <form className="flex flex-col gap-4">
              <EmailInput />

              <PasswordInput id="password" label="Password" name="password" type="login" />

              <Button
                type="submit"
                className="mt-1 h-10 w-full text-label-lg text-primary-foreground"
              >
                Sign in
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-body-md text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className={`ml-1 text-label-lg text-primary hover:underline ${focusRing}`}
          >
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
