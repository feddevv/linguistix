import {
  COOLDOWN_SECONDS,
  verificationCooldownKey,
  resetPasswordCooldownKey,
} from './utils/cooldown.js';
import { Router, type NextFunction, type Request, type Response } from 'express';
import * as authController from './auth.controller.js';
import { validate } from '../../middlewares/validator.js';
import { loginSchema, registerSchema } from '@repo/shared';
import {
  forgotPasswordSchema,
  oauthSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verificationCooldownSchema,
  verifyEmailSchema,
} from './auth.schemas.js';
import { redisClient } from '../../lib/redis.js';
import { authLimiter, strictLimiter } from './auth.limiters.js';

export const router: Router = Router();

function checkCooldown(keyFor: (email: string) => string) {
  return async (
    req: Request<unknown, unknown, { email: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const key = keyFor(req.body.email);
    const acquired = await redisClient.SET(key, '1', {
      condition: 'NX',
      expiration: { type: 'EX', value: COOLDOWN_SECONDS },
    });
    if (!acquired) {
      const ttl = await redisClient.TTL(key);
      return res.status(429).json({
        errorCode: 'COOLDOWN',
        message: 'Too many requests. Please try again later.',
        retryAfter: ttl,
      });
    }

    next();
  };
}

router.post(
  '/auth/register',
  validate({ body: registerSchema }),
  authLimiter,
  authController.register,
);
router.post('/auth/login', validate({ body: loginSchema }), authLimiter, authController.login);
router.post('/auth/refresh', authController.refresh);
router.post('/auth/logout', authController.logout);
router.get('/auth/google', authController.google);
router.get(
  '/auth/google/callback',
  validate({ query: oauthSchema }),
  authLimiter,
  authController.googleCallback,
);
router.get(
  '/auth/verify-email',
  validate({ query: verifyEmailSchema }),
  authController.verifyEmail,
);

router.post(
  '/auth/resend-verification',
  validate({ body: resendVerificationSchema }),
  checkCooldown(verificationCooldownKey),
  strictLimiter,
  authController.resendVerification,
);

router.post(
  '/auth/forgot-password',
  validate({ body: forgotPasswordSchema }),
  checkCooldown(resetPasswordCooldownKey),
  strictLimiter,
  authController.forgotPassword,
);

router.post(
  '/auth/reset-password',
  validate({ body: resetPasswordSchema }),
  strictLimiter,
  authController.resetPassword,
);

router.post(
  '/auth/verification-cooldown',
  validate({ body: verificationCooldownSchema }),
  authController.getVerificationCooldown,
);
