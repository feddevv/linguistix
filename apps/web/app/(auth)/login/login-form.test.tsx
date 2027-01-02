import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { toast } from 'sonner';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

import { currentUserQueryOptions } from '@/features/auth/config/queries';
import { loginResponse } from '@/test/mocks/fixtures/auth';
import { loginUrl } from '@/test/mocks/handlers/auth';
import { server } from '@/test/mocks/server';
import LoginForm from './login-form';

const replace = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

function renderForm() {
  const user = userEvent.setup();
  const requests: Request[] = [];
  function recordRequest({ request }: { request: Request }) {
    requests.push(request.clone());
  }
  server.events.on('request:start', recordRequest);
  onTestFinished(() => server.events.removeListener('request:start', recordRequest));

  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <LoginForm />
    </QueryClientProvider>,
  );

  const email = screen.getByRole('textbox', { name: 'Email' });
  const password = screen.getByLabelText('Password');
  const submit = screen.getByRole('button', { name: 'Sign in' });

  async function signIn(address = 'ada@example.com', secret = 'secret') {
    await user.type(email, address);
    await user.type(password, secret);
    await user.click(submit);
  }

  return { user, email, password, submit, signIn, requests, client };
}

describe('login validation', () => {
  it('requires both fields and clears errors as they are corrected', async () => {
    const { user, email, password, submit, requests } = renderForm();
    await user.click(submit);

    expect(await screen.findByText('Email is required')).toBeVisible();
    expect(screen.getByText('Password is required')).toBeVisible();

    await user.type(email, 'ada@example.com');
    expect(screen.queryByText('Email is required')).not.toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeVisible();
    await user.type(password, 'secret');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(requests).toHaveLength(0);
  });

  it.each([
    ['ada@example', 'secret', 'Invalid email format'],
    ['ada@example.com', '      ', 'Password is required'],
    ['ada@example.com', ' 12345 ', 'Password should be at least 6 characters long'],
  ])('rejects email "%s" and password "%s" before posting', async (address, secret, message) => {
    const { signIn, requests } = renderForm();
    await signIn(address, secret);
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(requests).toHaveLength(0);
  });
  it('rejects email and password values longer than 255 characters', async () => {
    const { user, email, password, submit, requests } = renderForm();
    await user.click(email);
    await user.paste('a'.repeat(244) + '@example.com');
    await user.click(password);
    await user.paste('x'.repeat(256));
    await user.click(submit);
    expect(await screen.findByText('Email should not exceed 255 characters')).toBeVisible();
    expect(screen.getByText('Password should not exceed 255 characters')).toBeVisible();
    expect(requests).toHaveLength(0);
  });
});

describe('signing in', () => {
  it('posts normalized credentials and redirects verified users home', async () => {
    const { signIn, requests, client } = renderForm();
    client.setQueryData(currentUserQueryOptions.queryKey, null);
    await signIn('Ada@Example.COM', ' secret ');

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/'));
    expect(client.getQueryData(currentUserQueryOptions.queryKey)).toEqual(loginResponse);
    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe('POST');
    expect(requests[0].credentials).toBe('include');
    expect(requests[0].url).toBe(loginUrl);
    expect(await requests[0].json()).toEqual({ email: 'ada@example.com', password: 'secret' });
  });

  it('redirects unverified users with the encoded email from the response', async () => {
    server.use(
      http.post(loginUrl, () =>
        HttpResponse.json({
          user: { ...loginResponse.user, isVerified: false, email: 'ada+school@example.com' },
        }),
      ),
    );
    const { signIn } = renderForm();
    await signIn();
    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith('/verify-email?email=ada%2Bschool%40example.com'),
    );
  });

  it('blocks repeated submissions while the request is pending', async () => {
    const pending = Promise.withResolvers<void>();
    server.use(
      http.post(loginUrl, async () => {
        await pending.promise;
        return HttpResponse.json(loginResponse);
      }),
    );
    const { signIn, user, submit, requests } = renderForm();
    try {
      await signIn();
      await waitFor(() => expect(submit).toBeDisabled());
      await user.click(submit);
      expect(replace).not.toHaveBeenCalled();
    } finally {
      pending.resolve();
    }
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/'));
    expect(requests).toHaveLength(1);
  });

  it('shows invalid credentials inline and clears the error on successful retry', async () => {
    server.use(
      http.post(
        loginUrl,
        () =>
          HttpResponse.json(
            { errorCode: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect' },
            { status: 401 },
          ),
        { once: true },
      ),
    );

    const { user, password, submit, signIn } = renderForm();
    await signIn();
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect');
    expect(toast.error).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    expect(submit).toBeEnabled();

    await user.clear(password);
    await user.type(password, 'corrected{Enter}');
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/'));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each([
    [
      'rate limit',
      () =>
        HttpResponse.json(
          { errorCode: 'REQUEST_LIMIT', message: 'Too many requests' },
          { status: 429 },
        ),
      'Too many requests',
    ],
    [
      'server error',
      () =>
        HttpResponse.json(
          { errorCode: 'SERVER_ERROR', message: 'Internal server error!' },
          { status: 500 },
        ),
      'Internal server error!',
    ],
    [
      'unexpected error body',
      () => HttpResponse.text('Bad Gateway', { status: 502 }),
      'Internal server error',
    ],
    ['network failure', () => HttpResponse.error(), 'Internal server error'],
  ] as const)('reports a %s and allows retry', async (_, respond, message) => {
    server.use(http.post(loginUrl, respond));
    const { signIn, submit } = renderForm();
    await signIn();

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
    expect(submit).toBeEnabled();
    expect(replace).not.toHaveBeenCalled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows and hides the password without changing it or submitting', async () => {
    const { user, password, requests } = renderForm();
    await user.type(password, 'secret');
    expect(password).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');
    expect(password).toHaveValue('secret');
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(password).toHaveAttribute('type', 'password');
    expect(password).toHaveValue('secret');
    expect(requests).toHaveLength(0);
  });
});
