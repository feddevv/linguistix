import type { Metadata } from 'next';
import { Suspense } from 'react';

import { verificationTokenSchema } from '@repo/shared';
import InvalidLinkCard from './invalid-link-card';
import ResetPasswordForm from './reset-password-form';

export const metadata: Metadata = {
  title: 'Reset password',
};

export default function ResetPasswordPage({ searchParams }: PageProps<'/reset-password'>) {
  return (
    <Suspense>
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetPasswordContent({
  searchParams,
}: Pick<PageProps<'/reset-password'>, 'searchParams'>) {
  const token = verificationTokenSchema.safeParse((await searchParams).token);
  if (!token.success) return <InvalidLinkCard />;

  return <ResetPasswordForm key={token.data} verificationToken={token.data} />;
}
