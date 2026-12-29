import { http, HttpResponse } from 'msw';
import { loginResponse, registerResponse } from '../fixtures/auth';

export const forgotPasswordUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/forgot-password`;
export const loginUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/login`;
export const registerUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/register`;
export const resetPasswordUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/reset-password`;

export const authHandlers = [
  http.post(forgotPasswordUrl, () =>
    HttpResponse.json({
      message:
        "If an account with this email exists and is verified, we've sent a new password reset link.",
    }),
  ),
  http.post(loginUrl, () => HttpResponse.json(loginResponse)),
  http.post(registerUrl, () => HttpResponse.json(registerResponse, { status: 201 })),
  http.post(resetPasswordUrl, () => HttpResponse.json({ message: 'Password has been reset' })),
];
