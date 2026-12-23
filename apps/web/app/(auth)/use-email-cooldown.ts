import { useEffect, useState } from 'react';

const RESEND_COOLDOWN_SECONDS = 60;

export function useEmailCooldown(initialCooldown = 0) {
  const [secondsLeft, setSecondsLeft] = useState(initialCooldown);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  function startCooldown(seconds = RESEND_COOLDOWN_SECONDS) {
    setSecondsLeft(seconds);
  }

  return { secondsLeft, startCooldown };
}
