import { http, HttpResponse } from 'msw';
import { loginResponse } from '../fixtures/auth';

export const loginUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/login`;

export const authHandlers = [http.post(loginUrl, () => HttpResponse.json(loginResponse))];
