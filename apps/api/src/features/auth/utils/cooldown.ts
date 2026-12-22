export const COOLDOWN_SECONDS = 60;

export function verificationCooldownKey(email: string) {
  return `cooldown:${email}:resend-email-verification`;
}

export function resetPasswordCooldownKey(email: string) {
  return `cooldown:${email}:reset-password`;
}
