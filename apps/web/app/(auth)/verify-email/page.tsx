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

  return <VerifyEmailCard variant="check-inbox" email={email} />;
}
