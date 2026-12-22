import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { registerSchema } from '@repo/shared';
import CheckInboxCard from './check-inbox-card';
import InvalidLinkCard from './invalid-link-card';
import VerificationResultCard from './verification-result-card';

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
  const { email, status, error } = await searchParams;

  if (error === 'INVALID_VERIFICATION_TOKEN') return <InvalidLinkCard />;
  if (error === 'EMAIL_ALREADY_VERIFIED')
    return <VerificationResultCard variant="already-verified" />;
  if (error !== undefined) return <VerificationResultCard variant="error" />;
  if (status === 'success') return <VerificationResultCard variant="success" />;

  const parsed = registerSchema.shape.email.safeParse(email);
  if (!parsed.success) redirect('/register');

  const initialCooldown = await getVerificationCooldown(parsed.data);
  return <CheckInboxCard key={parsed.data} email={parsed.data} initialCooldown={initialCooldown} />;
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
