import type { Request, Response } from 'express';
import type {
  ForgotPasswordInput,
  ResetPasswordInput,
  LoginInput,
  LoginResponseDTO,
  RegisterInput,
  RegisterResponseDTO,
} from '@repo/shared';
import * as authService from './auth.service.js';
import { deleteJWTCookie, setJWTCookie } from './utils/index.js';
import { verifyEmailSchema } from './auth.schemas.js';
import type {
  OAuthQueryString,
  ResendVerificationBody,
  VerificationCooldownBody,
} from './auth.schemas.js';
import { AppError } from '../../errors/AppError.js';
import type { ErrorCode } from '@repo/shared';

const ACCESS_TOKEN_EXPIRES_AT = 15 * 60 * 1000;
const REFRESH_TOKEN_EXPIRES_AT = 15 * 24 * 60 * 60 * 1000;

function buildErrorUrl(baseUrl: string, error: ErrorCode, paths?: string[]) {
  const url = new URL(baseUrl);

  if (paths) {
    for (const path of paths) {
      url.pathname += `${path}/`;
    }
  }

  url.searchParams.append('error', error);

  return url.toString();
}

export async function register(
  req: Request<unknown, unknown, RegisterInput>,
  res: Response<RegisterResponseDTO>,
) {
  const user = await authService.register(req.body);

  res.status(201).json({
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    },
  });
}

export async function login(
  req: Request<unknown, unknown, LoginInput>,
  res: Response<LoginResponseDTO>,
) {
  const { accessToken, refreshToken, user } = await authService.login(req.body);

  setJWTCookie(res, 'accessToken', accessToken, ACCESS_TOKEN_EXPIRES_AT);

  setJWTCookie(res, 'refreshToken', refreshToken, REFRESH_TOKEN_EXPIRES_AT);

  res.json({
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
  });
}

export async function refresh(req: Request, res: Response) {
  const raw = req.cookies.refreshToken;
  const refreshToken = typeof raw === 'string' ? raw : undefined;

  try {
    const { newAccessToken, newRefreshToken } = await authService.refresh(refreshToken);

    setJWTCookie(res, 'accessToken', newAccessToken, ACCESS_TOKEN_EXPIRES_AT);

    setJWTCookie(res, 'refreshToken', newRefreshToken, REFRESH_TOKEN_EXPIRES_AT);

    res.json({ message: 'Refreshed' });
  } catch (err) {
    deleteJWTCookie(res, 'accessToken');
    deleteJWTCookie(res, 'refreshToken');

    throw err;
  }
}

export async function logout(req: Request, res: Response) {
  const raw = req.cookies.refreshToken;
  const refreshToken = typeof raw === 'string' ? raw : undefined;

  deleteJWTCookie(res, 'refreshToken');
  deleteJWTCookie(res, 'accessToken');

  await authService.logout(refreshToken);

  res.sendStatus(200);
}

export async function google(req: Request, res: Response) {
  const { googleAuthUrl, state } = authService.google();

  res.cookie('google-oauth-state', state, {
    httpOnly: true,
    maxAge: 10 * 60 * 1000,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });

  res.redirect(googleAuthUrl);
}

export async function googleCallback(req: Request, res: Response) {
  const { code, state: queryState, error } = req.validatedQuery as OAuthQueryString;
  const paths = ['login'];

  if (error) {
    if (error === 'access_denied') {
      return res.redirect(buildErrorUrl(process.env.FRONTEND_URL!, 'CANCELED_AUTH', paths));
    } else return res.redirect(buildErrorUrl(process.env.FRONTEND_URL!, 'SERVER_ERROR', ['login']));
  }

  const cookieState = req.cookies['google-oauth-state'] as string | undefined;

  if (!cookieState || !queryState || cookieState !== queryState) {
    return res.redirect(buildErrorUrl(process.env.FRONTEND_URL!, 'INVALID_STATE', paths));
  }

  res.clearCookie('google-oauth-state', {
    httpOnly: true,
    maxAge: 10 * 60 * 1000,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });

  if (!code) {
    return res.redirect(buildErrorUrl(process.env.FRONTEND_URL!, 'INVALID_GRANT', paths));
  }

  try {
    const { accessToken, refreshToken } = await authService.handleGoogleCallback(code);

    setJWTCookie(res, 'accessToken', accessToken, ACCESS_TOKEN_EXPIRES_AT);
    setJWTCookie(res, 'refreshToken', refreshToken, REFRESH_TOKEN_EXPIRES_AT);

    res.redirect(process.env.FRONTEND_URL!);
  } catch (err) {
    if (err instanceof AppError) {
      return res.redirect(buildErrorUrl(process.env.FRONTEND_URL!, err.errorCode, paths));
    }
    console.error(err);
    res.redirect(buildErrorUrl(process.env.FRONTEND_URL!, 'SERVER_ERROR', paths));
  }
}

export async function verifyEmail(req: Request, res: Response) {
  const url = new URL('/verify-email', process.env.FRONTEND_URL!).href;
  const query = verifyEmailSchema.safeParse(req.query);
  if (!query.success) return res.redirect(buildErrorUrl(url, 'INVALID_VERIFICATION_TOKEN'));

  try {
    await authService.verifyEmail(query.data.token);
    res.redirect(url + '?status=success');
  } catch (err) {
    if (
      err instanceof AppError &&
      (err.errorCode === 'INVALID_VERIFICATION_TOKEN' || err.errorCode === 'EMAIL_ALREADY_VERIFIED')
    ) {
      return res.redirect(buildErrorUrl(url, err.errorCode));
    }
    console.error(err);
    res.redirect(buildErrorUrl(url, 'SERVER_ERROR'));
  }
}

export async function resendVerification(
  req: Request<unknown, unknown, ResendVerificationBody>,
  res: Response,
) {
  await authService.resendVerification(req.body.email);

  res.json({
    message:
      "If an account with this email exists and isn't verified yet, we've sent a new verification link.",
  });
}

export async function forgotPassword(
  req: Request<unknown, unknown, ForgotPasswordInput>,
  res: Response,
) {
  await authService.forgotPassword(req.body.email);

  res.json({
    message:
      "If an account with this email exists and is verified, we've sent a new password reset link.",
  });
}

export async function resetPassword(
  req: Request<unknown, unknown, ResetPasswordInput>,
  res: Response,
) {
  const { newPassword, verificationToken } = req.body;
  await authService.resetPassword(verificationToken, newPassword);

  res.json({ message: 'Password has been reset' });
}

export async function getVerificationCooldown(
  req: Request<unknown, unknown, VerificationCooldownBody>,
  res: Response,
) {
  const { email } = req.body;

  const cooldown = await authService.getVerificationCooldown(email);

  res.json({
    retryAfter: cooldown,
  });
}
