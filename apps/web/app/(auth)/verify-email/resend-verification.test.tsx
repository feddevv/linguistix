import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { ReactElement } from 'react';
import { toast } from 'sonner';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

import { resendVerificationUrl } from '@/test/mocks/handlers/auth';
import { server } from '@/test/mocks/server';
import CheckInboxCard from './check-inbox-card';
import InvalidLinkCard from './invalid-link-card';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const email = 'ada+student@example.com';

function renderCard(card: ReactElement) {
  const user = userEvent.setup();
  const requests: Request[] = [];
  function recordRequest({ request }: { request: Request }) {
    requests.push(request.clone());
  }
  server.events.on('request:start', recordRequest);
  onTestFinished(() => server.events.removeListener('request:start', recordRequest));

  render(<QueryClientProvider client={new QueryClient()}>{card}</QueryClientProvider>);
  return { user, requests };
}

describe('/verify-email inbox', () => {
  it('enables resend when the initial cooldown expires', () => {
    vi.useFakeTimers();
    onTestFinished(() => {
      vi.useRealTimers();
    });
    renderCard(<CheckInboxCard email={email} initialCooldown={1} />);
    const resend = screen.getByRole('button', { name: 'Resend email' });
    expect(resend).toBeDisabled();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(resend).toBeEnabled();
    expect(screen.queryByText(/You can request another email/)).toBeNull();
  });

  it('resends to the displayed address and starts a new cooldown with generic confirmation', async () => {
    const { user, requests } = renderCard(<CheckInboxCard email={email} initialCooldown={0} />);
    const resend = screen.getByRole('button', { name: 'Resend email' });
    await user.click(resend);

    expect(await screen.findByText('You can request another email in 60s.')).toBeVisible();
    expect(resend).toBeDisabled();
    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe('POST');
    expect(requests[0].url).toBe(resendVerificationUrl);
    expect(await requests[0].json()).toEqual({ email });
    expect(toast.success).toHaveBeenCalledWith(
      'If your account needs verification, we’ll send you a link.',
    );
  });

  it('blocks resend while pending and allows retry after a network failure', async () => {
    const response = Promise.withResolvers<Response>();
    server.use(http.post(resendVerificationUrl, () => response.promise, { once: true }));
    const { user } = renderCard(<CheckInboxCard email={email} initialCooldown={0} />);
    const resend = screen.getByRole('button', { name: 'Resend email' });
    await user.click(resend);
    await waitFor(() => expect(resend).toBeDisabled());
    response.resolve(HttpResponse.error());
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Something went wrong. Please try again.'),
    );
    await waitFor(() => expect(resend).toBeEnabled());
    await user.click(resend);
    expect(await screen.findByText('You can request another email in 60s.')).toBeVisible();
  });
});

describe('/verify-email invalid link', () => {
  it('rejects malformed email without sending a request', async () => {
    const { user, requests } = renderCard(<InvalidLinkCard />);
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'ada@example');
    await user.click(screen.getByRole('button', { name: 'Send new link' }));
    expect(await screen.findByText('Invalid email format')).toBeVisible();
    expect(requests).toHaveLength(0);
    expect(replace).not.toHaveBeenCalled();
  });

  it('requests a link and opens the inbox with the normalized, encoded address', async () => {
    const { user, requests } = renderCard(<InvalidLinkCard />);
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'Ada+Student@Example.COM');
    await user.click(screen.getByRole('button', { name: 'Send new link' }));
    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith('/verify-email?email=ada%2Bstudent%40example.com'),
    );
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe(resendVerificationUrl);
    expect(await requests[0].json()).toEqual({ email });
  });

  it('keeps the address and respects the server cooldown without navigating', async () => {
    const message = 'Too many requests. Please try again later.';
    server.use(
      http.post(resendVerificationUrl, () =>
        HttpResponse.json({ errorCode: 'COOLDOWN', message, retryAfter: 17 }, { status: 429 }),
      ),
    );
    const { user } = renderCard(<InvalidLinkCard />);
    const input = screen.getByRole('textbox', { name: 'Email' });
    await user.type(input, email);
    const submit = screen.getByRole('button', { name: 'Send new link' });
    await user.click(submit);
    expect(await screen.findByText('You can request another email in 17s.')).toBeVisible();
    expect(submit).toBeDisabled();
    expect(input).toHaveValue(email);
    expect(toast.error).toHaveBeenCalledWith(message);
    expect(replace).not.toHaveBeenCalled();
  });
});
