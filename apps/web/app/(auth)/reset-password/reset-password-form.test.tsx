import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { toast } from 'sonner';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

import { resetPasswordUrl } from '@/test/mocks/handlers/auth';
import { server } from '@/test/mocks/server';
import ResetPasswordForm from './reset-password-form';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn() } }));

const verificationToken = 'ab'.repeat(32);

function renderForm() {
  const user = userEvent.setup();
  const requests: Request[] = [];
  function recordRequest({ request }: { request: Request }) {
    requests.push(request.clone());
  }
  server.events.on('request:start', recordRequest);
  onTestFinished(() => server.events.removeListener('request:start', recordRequest));

  render(
    <QueryClientProvider client={new QueryClient()}>
      <ResetPasswordForm verificationToken={verificationToken} />
    </QueryClientProvider>,
  );

  const password = screen.getByLabelText('New password');
  const confirmation = screen.getByLabelText('Confirm password');
  const submit = screen.getByRole('button', { name: 'Update password' });

  async function updatePassword(secret = 'new-secret', repeat = secret) {
    await user.type(password, secret);
    await user.type(confirmation, repeat);
    await user.click(submit);
  }

  return { user, password, confirmation, submit, requests, updatePassword };
}

describe('reset password validation', () => {
  it('requires both fields before posting', async () => {
    const { user, password, confirmation, submit, requests } = renderForm();
    await user.click(submit);
    expect(await screen.findByText('Password is required')).toBeVisible();
    expect(password).toBeInvalid();
    expect(confirmation).toBeInvalid();
    expect(requests).toHaveLength(0);
  });

  it('rejects passwords shorter than six characters after trimming', async () => {
    const { updatePassword, requests } = renderForm();
    await updatePassword(' 12345 ');
    expect(await screen.findByText('Password should be at least 6 characters long')).toBeVisible();
    expect(requests).toHaveLength(0);
  });

  it('rejects passwords longer than 255 characters', async () => {
    const { user, password, confirmation, submit, requests } = renderForm();
    for (const field of [password, confirmation]) {
      await user.click(field);
      await user.paste('x'.repeat(256));
    }
    await user.click(submit);
    expect(await screen.findByText('Password should not exceed 255 characters')).toBeVisible();
    expect(
      screen.getByText('Password confirmation should not exceed 255 characters'),
    ).toBeVisible();
    expect(requests).toHaveLength(0);
  });

  it('blocks mismatched passwords until the confirmation is corrected', async () => {
    const { user, confirmation, updatePassword, requests } = renderForm();
    await updatePassword('new-secret', 'new-secre');
    expect(await screen.findByRole('alert')).toHaveTextContent("Passwords don't match");
    expect(confirmation).toBeInvalid();
    expect(requests).toHaveLength(0);

    await user.type(confirmation, 't');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(confirmation).toBeValid();
  });
});

describe('resetting a password', () => {
  it('posts the token and trimmed passwords, confirms success and redirects to login', async () => {
    const { updatePassword, requests } = renderForm();
    await updatePassword(' secret ', 'secret');

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
    expect(toast.success).toHaveBeenCalledWith('Password updated. Log in with your new password.');
    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe('POST');
    expect(requests[0].url).toBe(resetPasswordUrl);
    expect(await requests[0].json()).toEqual({
      verificationToken,
      newPassword: 'secret',
      confirmPassword: 'secret',
    });
  });

  it('blocks repeated submissions while the password is being updated', async () => {
    const pending = Promise.withResolvers<void>();
    server.use(
      http.post(resetPasswordUrl, async () => {
        await pending.promise;
        return HttpResponse.json({ message: 'Password has been reset' });
      }),
    );
    const { user, updatePassword, requests } = renderForm();
    try {
      await updatePassword();
      const updating = await screen.findByRole('button', { name: 'Updating…' });
      expect(updating).toBeDisabled();
      await user.click(updating);
      expect(replace).not.toHaveBeenCalled();
    } finally {
      pending.resolve();
    }
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
    expect(requests).toHaveLength(1);
  });

  it('replaces the form with a recovery link when the token has expired or been used', async () => {
    server.use(
      http.post(resetPasswordUrl, () =>
        HttpResponse.json(
          {
            errorCode: 'INVALID_VERIFICATION_TOKEN',
            message: 'Invalid or expired verification token',
          },
          { status: 400 },
        ),
      ),
    );
    const { updatePassword } = renderForm();
    await updatePassword();

    expect(
      await screen.findByRole('heading', { name: 'This reset link is invalid' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Request a new link' })).toHaveAttribute(
      'href',
      '/forgot-password',
    );
    expect(screen.queryByLabelText('New password')).not.toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });

  it.each([
    [
      'rate limit',
      () =>
        HttpResponse.json(
          { errorCode: 'REQUEST_LIMIT', message: 'Too many requests' },
          { status: 429 },
        ),
      'Too many attempts. Please try again later.',
    ],
    [
      'server error',
      () =>
        HttpResponse.json(
          { errorCode: 'SERVER_ERROR', message: 'Internal server error!' },
          { status: 500 },
        ),
      'Could not update your password. Please try again.',
    ],
    [
      'network failure',
      () => HttpResponse.error(),
      'Could not update your password. Please try again.',
    ],
  ] as const)('shows inline feedback for a %s and allows retry', async (_, respond, feedback) => {
    server.use(http.post(resetPasswordUrl, respond, { once: true }));
    const { user, submit, updatePassword } = renderForm();
    await updatePassword();
    expect(await screen.findByRole('alert')).toHaveTextContent(feedback);
    expect(replace).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();

    await user.click(submit);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
