import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { api } from '@/lib/axios';
import { isErrorResponse } from '@/lib/errors';

const RESEND_COOLDOWN_SECONDS = 60;

export function useResendVerification(initialCooldown = 0) {
  const [secondsLeft, setSecondsLeft] = useState(initialCooldown);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const { mutate, isPending } = useMutation({
    mutationFn: async (email: string) => {
      await api.post('/api/auth/resend-verification', { email });
    },
    onSuccess: () => {
      setSecondsLeft(RESEND_COOLDOWN_SECONDS);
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
        if (retryAfter > 0) setSecondsLeft(retryAfter);
      }

      toast.error(data.message ?? 'Something went wrong. Please try again.');
    },
  });

  const resendBlocked = isPending || secondsLeft > 0;

  return { resend: mutate, resendBlocked, secondsLeft };
}
