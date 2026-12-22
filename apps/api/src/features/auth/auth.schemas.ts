import { registerSchema, verificationTokenSchema } from '@repo/shared';
import z from 'zod';

export const oauthSchema = z.object({
  code: z.string().optional(),
  state: z.string().optional(),
  error: z.string().optional(),
});
export type OAuthQueryString = z.infer<typeof oauthSchema>;

export const verifyEmailSchema = z.object({
  token: verificationTokenSchema,
});

export const resendVerificationSchema = z.object({
  email: registerSchema.shape.email,
});
export type ResendVerificationBody = z.infer<typeof resendVerificationSchema>;

export const verificationCooldownSchema = z.object({
  email: resendVerificationSchema.shape.email,
});

export type VerificationCooldownBody = z.infer<typeof verificationCooldownSchema>;
