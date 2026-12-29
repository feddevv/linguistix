import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { toast } from 'sonner';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

import { forgotPasswordUrl } from '@/test/mocks/handlers/auth';
import { server } from '@/test/mocks/server';
import ForgotPasswordPage from './page';

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

function renderPage() {
  const user = userEvent.setup();
  const requests: Request[] = [];
  function recordRequest({ request }: { request: Request }) {
    requests.push(request.clone());
  }
  server.events.on('request:start', recordRequest);
  onTestFinished(() => server.events.removeListener('request:start', recordRequest));

  render(
    <QueryClientProvider client={new QueryClient()}>
      <ForgotPasswordPage />
    </QueryClientProvider>,
  );

  async function requestLink(address = 'ada@example.com') {
    const email = screen.getByRole('textbox', { name: 'Email' });
    await user.clear(email);
    await user.type(email, address);
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));
  }

  return { user, requests, requestLink };
}

describe('/forgot-password', () => {
  it('rejects malformed email before sending a request', async () => {
    const { requests, requestLink } = renderPage();
    await requestLink('ada@example');
    expect(await screen.findByText('Invalid email format')).toBeVisible();
    expect(requests).toHaveLength(0);
  });

  it('posts the normalized email and shows a generic confirmation with a resend cooldown', async () => {
    const { requests, requestLink } = renderPage();
    await requestLink('Ada@Example.COM');

    expect(await screen.findByRole('heading', { name: 'Check your inbox' })).toBeVisible();
    expect(screen.getByText(/If this email belongs to a verified account/)).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('ada@example.com');
    expect(screen.getByRole('button', { name: 'Resend in 60s' })).toBeDisabled();
    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe('POST');
    expect(requests[0].url).toBe(forgotPasswordUrl);
    expect(await requests[0].json()).toEqual({ email: 'ada@example.com' });
  });

  it('allows a different address during the original email cooldown', async () => {
    const { user, requests, requestLink } = renderPage();
    await requestLink();
    await user.click(await screen.findByRole('button', { name: 'Use a different email' }));
    await requestLink('grace@example.com');
    expect(await screen.findByRole('status')).toHaveTextContent('grace@example.com');
    expect(await requests[1].json()).toEqual({ email: 'grace@example.com' });
  });

  it('honors the server cooldown and resends to the same address once it expires', async () => {
    server.use(
      http.post(
        forgotPasswordUrl,
        () =>
          HttpResponse.json(
            {
              errorCode: 'COOLDOWN',
              message: 'Too many requests. Please try again later.',
              retryAfter: 1,
            },
            { status: 429 },
          ),
        { once: true },
      ),
    );
    const { user, requests, requestLink } = renderPage();
    await requestLink();
    expect(await screen.findByRole('button', { name: 'Resend in 1s' })).toBeDisabled();
    const resend = await screen.findByRole('button', { name: 'Resend email' }, { timeout: 3000 });
    await user.click(resend);
    expect(await screen.findByRole('button', { name: 'Resend in 60s' })).toBeDisabled();
    expect(await requests[1].json()).toEqual({ email: 'ada@example.com' });
    expect(toast.success).toHaveBeenCalledWith('Check your inbox for a new reset link.');
  });

  it.each([
    [429, 'REQUEST_LIMIT', 'Too many requests. Please try again later.'],
    [500, 'SERVER_ERROR', 'Could not request a reset link. Please try again.'],
  ] as const)(
    'shows feedback for HTTP %i and lets the user retry',
    async (status, errorCode, feedback) => {
      server.use(
        http.post(forgotPasswordUrl, () => HttpResponse.json({ errorCode }, { status }), {
          once: true,
        }),
      );
      const { user, requestLink } = renderPage();
      await requestLink();
      await waitFor(() => expect(toast.error).toHaveBeenCalledWith(feedback));
      expect(screen.getByRole('textbox', { name: 'Email' })).toHaveValue('ada@example.com');
      await user.click(screen.getByRole('button', { name: 'Send reset link' }));
      expect(await screen.findByRole('status')).toHaveTextContent('ada@example.com');
    },
  );
});
