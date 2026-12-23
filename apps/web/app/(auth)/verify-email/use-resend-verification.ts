import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';

import { api } from '@/lib/axios';
import { isErrorResponse } from '@/lib/errors';
import { useEmailCooldown } from '../use-email-cooldown';

export function useResendVerification(initialCooldown = 0) {
  const { secondsLeft, startCooldown } = useEmailCooldown(initialCooldown);

  const { mutate, isPending } = useMutation({
    mutationFn: async (email: string) => {
      await api.post('/api/auth/resend-verification', { email });
    },
    onSuccess: () => {
      startCooldown();
      toast.success('If your account needs verification, we’ll send you a link.');
    },
    onError: (error: AxiosError | Error) => {
      const data = error instanceof AxiosError ? error.response?.data : undefined;

      if (!isErrorResponse(data)) {
        toast.error('Something went wrong. Please try again.');
        return;
      }

      if (data.errorCode === 'COOLDOWN' && 'retryAfter' in data) {
        const retryAfter = Number(data.retryAfter);
        if (retryAfter > 0) startCooldown(retryAfter);
      }

      toast.error(data.message ?? 'Something went wrong. Please try again.');
    },
  });

  const resendBlocked = isPending || secondsLeft > 0;

  return { resend: mutate, resendBlocked, secondsLeft };
}
