import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import VerifyEmailCard from './verify-email-card';

export const metadata: Metadata = {
  title: 'Verify Email',
};

export default function VerifyEmailPage({ searchParams }: PageProps<'/verify-email'>) {
  return (
    <Suspense>
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VerifyEmailContent({
  searchParams,
}: Pick<PageProps<'/verify-email'>, 'searchParams'>) {
  const { email } = await searchParams;

  if (typeof email !== 'string' || email.length === 0) redirect('/register');

  const initialCooldown = await getVerificationCooldown(email);

  return (
    <VerifyEmailCard
      key={email}
      variant="check-inbox"
      email={email}
      initialCooldown={initialCooldown}
    />
  );
}

async function getVerificationCooldown(email: string): Promise<number> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/verification-cooldown`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!response.ok) return 0;

    const { retryAfter } = await response.json();
    return Number.isInteger(retryAfter) && retryAfter > 0 ? retryAfter : 0;
  } catch {
    return 0;
  }
}
