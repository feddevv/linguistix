// @vitest-environment node
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loginResponse } from '@/test/mocks/fixtures/auth';
import { meUrl } from '@/test/mocks/handlers/auth';
import { server } from '@/test/mocks/server';
import { requireAuth, requireGuest } from './guards';

const cookieStore = new Map<string, { value: string }>();
const redirect = vi.fn((path: string) => {
  throw new Error(`Redirect to ${path}`);
});
vi.mock('next/server', () => ({ connection: async () => undefined }));
vi.mock('next/headers', () => ({ cookies: async () => cookieStore }));
vi.mock('next/navigation', () => ({ redirect: (path: string) => redirect(path) }));

beforeEach(() => {
  cookieStore.clear();
  cookieStore.set('accessToken', { value: 'access-token' });
  cookieStore.set('refreshToken', { value: 'private' });
});

describe('session guards', () => {
  it('skips the profile request when the access cookie is absent', async () => {
    cookieStore.delete('accessToken');
    const handler = vi.fn(() => HttpResponse.json(loginResponse));
    server.use(http.get(meUrl, handler));
    await expect(requireGuest()).resolves.toBeNull();
    await expect(requireAuth()).rejects.toThrow('Redirect to /login');
    expect(handler).not.toHaveBeenCalled();
  });

  it('forwards only the access cookie and redirects authenticated visitors home', async () => {
    const cookies: (string | null)[] = [];
    server.use(
      http.get(meUrl, ({ request }) => {
        cookies.push(request.headers.get('cookie'));
        return HttpResponse.json(loginResponse);
      }),
    );
    await expect(requireAuth()).resolves.toEqual(loginResponse);
    await expect(requireGuest()).rejects.toThrow('Redirect to /');
    expect(cookies).toEqual(['accessToken=access-token', 'accessToken=access-token']);
  });

  it.each([
    [401, 'INVALID_TOKEN'],
    [404, 'USER_NOT_FOUND'],
  ] as const)('treats %s %s as a guest', async (status, errorCode) => {
    server.use(http.get(meUrl, () => HttpResponse.json({ errorCode }, { status })));
    await expect(requireGuest()).resolves.toBeNull();
    await expect(requireAuth()).rejects.toThrow('Redirect to /login');
  });

  it.each([404, 429, 500, 'network'] as const)(
    'propagates %s failures without redirects',
    async (status) => {
      server.use(
        http.get(meUrl, () =>
          status === 'network' ? HttpResponse.error() : new HttpResponse(null, { status }),
        ),
      );
      await expect(requireGuest()).rejects.toThrow('Unable to load the current user');
      await expect(requireAuth()).rejects.toThrow('Unable to load the current user');
      expect(redirect).not.toHaveBeenCalled();
    },
  );
});
