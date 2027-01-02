import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { within } from '@testing-library/react';
import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import LoginPage from './page';

vi.mock('@/features/auth/guards', () => ({ requireGuest: async () => null }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

async function renderPage(error?: string | string[]) {
  const stream = await renderToReadableStream(
    <QueryClientProvider client={new QueryClient()}>
      <LoginPage params={Promise.resolve({})} searchParams={Promise.resolve({ error })} />
    </QueryClientProvider>,
  );
  await stream.allReady;
  const page = document.createElement('div');
  page.innerHTML = await new Response(stream).text();
  return within(page);
}

describe('/login', () => {
  it('offers password, Google, recovery and registration paths', async () => {
    const page = await renderPage();
    expect(page.getByRole('heading', { name: 'Sign in to Linguistix' })).toBeDefined();
    expect(page.getByRole('button', { name: 'Sign in' })).toBeEnabled();
    expect(page.getByRole('link', { name: 'Continue with Google' })).toHaveAttribute(
      'href',
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/google`,
    );
    expect(page.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute(
      'href',
      '/forgot-password',
    );
    expect(page.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/register');
  });

  it('treats canceled Google sign-in as a status', async () => {
    const page = await renderPage('CANCELED_AUTH');
    expect(page.getByRole('status')).toHaveTextContent('Google sign-in was canceled.');
    expect(page.queryByRole('alert')).toBeNull();
  });

  it.each([
    ['INVALID_STATE', 'session is invalid or has expired'],
    ['INVALID_GRANT', 'couldn’t complete Google sign-in'],
    ['EMAIL_UNVERIFIED', 'Verify your email address with Google'],
    ['EMAIL_IN_USE', 'Try signing in with your email and password'],
    ['SERVER_ERROR', 'Something went wrong during Google sign-in'],
  ])('shows a Google sign-in alert for %s', async (error, message) => {
    const page = await renderPage(error);
    expect(page.getByRole('alert')).toHaveTextContent(message);
  });

  it.each([['UNKNOWN'], ['constructor'], [['CANCELED_AUTH', 'INVALID_STATE']]])(
    'ignores unknown or repeated error parameters (%j)',
    async (error) => {
      const page = await renderPage(error);
      expect(page.queryByRole('alert')).toBeNull();
      expect(page.queryByRole('status')).toBeNull();
    },
  );
});
