import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { within } from '@testing-library/react';
import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import ResetPasswordPage from './page';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

const token = 'ab'.repeat(32);

async function renderPage(token?: string | string[]) {
  const stream = await renderToReadableStream(
    <QueryClientProvider client={new QueryClient()}>
      <ResetPasswordPage params={Promise.resolve({})} searchParams={Promise.resolve({ token })} />
    </QueryClientProvider>,
  );
  await stream.allReady;
  const page = document.createElement('div');
  page.innerHTML = await new Response(stream).text();
  return within(page);
}

describe('/reset-password', () => {
  it('offers two masked password fields for a reset link with a token', async () => {
    const page = await renderPage(token);
    expect(page.getByRole('heading', { name: 'Set a new password' })).toBeDefined();
    expect(page.getByLabelText('New password')).toHaveAttribute('type', 'password');
    expect(page.getByLabelText('Confirm password')).toHaveAttribute('type', 'password');
    expect(page.getByRole('button', { name: 'Update password' })).toBeEnabled();
  });

  it.each([[undefined], [''], ['   '], [[token, token]]])(
    'offers a replacement link for a missing, blank or repeated token (%j)',
    async (value) => {
      const page = await renderPage(value);
      expect(page.getByRole('heading', { name: 'This reset link is invalid' })).toBeDefined();
      expect(page.getByRole('link', { name: 'Request a new link' })).toHaveAttribute(
        'href',
        '/forgot-password',
      );
      expect(page.queryByLabelText('New password')).toBeNull();
    },
  );
});
