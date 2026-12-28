import { http, HttpResponse } from 'msw';
import { loginResponse, registerResponse } from '../fixtures/auth';

export const loginUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/login`;
export const registerUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/register`;

export const authHandlers = [
  http.post(loginUrl, () => HttpResponse.json(loginResponse)),
  http.post(registerUrl, () => HttpResponse.json(registerResponse, { status: 201 })),
];
