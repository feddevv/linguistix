import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { verificationCooldownUrl } from '@/test/mocks/handlers/auth';
import { server } from '@/test/mocks/server';
import VerifyEmailPage from './page';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn() }),
  redirect: (url: string) => {
    throw new Error(`Redirect to ${url}`);
  },
}));

async function renderPage(searchParams: Awaited<PageProps<'/verify-email'>['searchParams']>) {
  const errors: unknown[] = [];
  const stream = await renderToReadableStream(
    <QueryClientProvider client={new QueryClient()}>
      <VerifyEmailPage params={Promise.resolve({})} searchParams={Promise.resolve(searchParams)} />
    </QueryClientProvider>,
    {
      onError(error) {
        errors.push(error);
      },
    },
  );
  await stream.allReady;
  if (errors.length) throw errors[0];
  const page = document.createElement('div');
  page.innerHTML = await new Response(stream).text();
  return within(page);
}

describe('/verify-email', () => {
  it.each([
    [{ status: 'success' }, 'Email verified', 'Log in'],
    [{ error: 'EMAIL_ALREADY_VERIFIED' }, 'Email already verified', 'Log in'],
    [{ error: 'SERVER_ERROR' }, 'Something went wrong', 'Back to Log in'],
    [{ error: 'UNKNOWN', status: 'success' }, 'Something went wrong', 'Back to Log in'],
  ] as const)(
    'shows the verification result for %j and links to login',
    async (params, title, link) => {
      const page = await renderPage(params);
      expect(page.getByRole('heading', { name: title })).toBeDefined();
      expect(page.getByRole('link', { name: link })).toHaveAttribute('href', '/login');
      expect(page.queryByRole('button')).toBeNull();
    },
  );

  it('offers a replacement link or login for an invalid verification token', async () => {
    const page = await renderPage({ error: 'INVALID_VERIFICATION_TOKEN' });
    expect(page.getByRole('heading', { name: 'This link is no longer valid' })).toBeDefined();
    expect(page.getByRole('textbox', { name: 'Email' })).toHaveValue('');
    expect(page.getByRole('button', { name: 'Send new link' })).toBeEnabled();
    expect(page.getByRole('link', { name: 'Back to Log in' })).toHaveAttribute('href', '/login');
  });

  it.each([[undefined], [''], ['ada@example'], [['ada@example.com', 'grace@example.com']]])(
    'redirects to registration for a missing, invalid or repeated email (%j)',
    async (email) => {
      await expect(renderPage({ email })).rejects.toThrow('Redirect to /register');
    },
  );

  it('shows the normalized address, login and registration links when resending is available', async () => {
    const page = await renderPage({ email: 'Ada@Example.COM' });
    expect(page.getByRole('heading', { name: 'Check your inbox' })).toBeDefined();
    expect(page.getByText('ada@example.com')).toBeDefined();
    expect(page.getByRole('link', { name: 'Go to Log in' })).toHaveAttribute('href', '/login');
    expect(page.getByRole('link', { name: 'Register again' })).toHaveAttribute('href', '/register');
    expect(page.getByRole('button', { name: 'Resend email' })).toBeEnabled();
  });

  it('checks the normalized address and blocks resend for the remaining cooldown', async () => {
    const lookup = vi.fn();
    server.use(
      http.post(verificationCooldownUrl, async ({ request }) => {
        lookup(await request.json());
        return HttpResponse.json({ retryAfter: 23 });
      }),
    );
    const page = await renderPage({ email: 'Ada@Example.COM' });
    expect(lookup).toHaveBeenCalledWith({ email: 'ada@example.com' });
    expect(page.getByRole('button', { name: 'Resend email' })).toBeDisabled();
    expect(page.getByText('You can request another email in 23s.')).toBeDefined();
  });

  it.each([
    ['fails', () => HttpResponse.error()],
    [
      'returns an HTTP error',
      () => HttpResponse.json({ errorCode: 'SERVER_ERROR' }, { status: 500 }),
    ],
    ['returns an invalid duration', () => HttpResponse.json({ retryAfter: 1.5 })],
  ] as const)('allows resend if the cooldown lookup %s', async (_, response) => {
    server.use(http.post(verificationCooldownUrl, response));
    const page = await renderPage({ email: 'ada@example.com' });
    expect(page.getByRole('button', { name: 'Resend email' })).toBeEnabled();
    expect(page.queryByText(/You can request another email/)).toBeNull();
  });
});
