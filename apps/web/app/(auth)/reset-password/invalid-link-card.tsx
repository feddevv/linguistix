import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { PasswordRecoveryCard } from '../password-recovery-card';

export default function InvalidLinkCard() {
  return (
    <PasswordRecoveryCard
      heading="This reset link is invalid"
      description="The link may be incomplete, expired, or already used. Request a new link to reset your password."
    >
      <Button asChild className="h-10 w-full text-label-lg">
        <Link href="/forgot-password">Request a new link</Link>
      </Button>
    </PasswordRecoveryCard>
  );
}
