import Image from 'next/image';
import Link from 'next/link';

import { GoogleIcon } from '@/components/icons/google-icon';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import RegisterForm from './register-form';
import { Metadata } from 'next';
import { requireGuest } from '@/features/auth/guards';

export const metadata: Metadata = {
  title: 'Sign Up',
};

export default async function RegisterPage() {
  await requireGuest();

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

          <RegisterForm />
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
