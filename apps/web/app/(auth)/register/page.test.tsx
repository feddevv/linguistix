import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { toast } from 'sonner';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

import { registerResponse } from '@/test/mocks/fixtures/auth';
import { registerUrl } from '@/test/mocks/handlers/auth';
import { server } from '@/test/mocks/server';
import RegisterPage from './page';

const replace = vi.fn();
vi.mock('@/features/auth/guards', () => ({ requireGuest: async () => null }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

async function renderPage() {
  const user = userEvent.setup();
  const requests: Request[] = [];
  function recordRequest({ request }: { request: Request }) {
    requests.push(request.clone());
  }
  server.events.on('request:start', recordRequest);
  onTestFinished(() => server.events.removeListener('request:start', recordRequest));

  render(
    <QueryClientProvider client={new QueryClient()}>{await RegisterPage()}</QueryClientProvider>,
  );

  const firstName = screen.getByRole('textbox', { name: 'First name' });
  const lastName = screen.getByRole('textbox', { name: 'Last name' });
  const email = screen.getByRole('textbox', { name: 'Email' });
  const password = screen.getByLabelText('Password');
  const confirmation = screen.getByLabelText('Confirm password');
  const submit = screen.getByRole('button', { name: 'Sign up' });

  async function signUp(address = 'ada@example.com', confirmPassword = 'secret') {
    await user.type(firstName, ' Ada ');
    await user.type(lastName, ' Lovelace ');
    await user.type(email, address);
    await user.type(password, ' secret ');
    await user.type(confirmation, confirmPassword);
    await user.click(submit);
  }

  return { user, firstName, lastName, email, password, confirmation, submit, requests, signUp };
}

describe('/register', () => {
  it('offers account creation and links to home and sign-in', async () => {
    await renderPage();
    expect(screen.getByRole('heading', { name: 'Create your Linguistix account' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Linguistix home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });

  it('posts normalized details with the default teacher role and opens email verification', async () => {
    const { signUp, requests } = await renderPage();
    expect(screen.getByRole('radio', { name: 'Teacher' })).toBeChecked();
    await signUp('Ada@Example.COM');

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith('/verify-email?email=ada%40example.com'),
    );
    expect(requests).toHaveLength(1);
    expect(requests[0].method).toBe('POST');
    expect(requests[0].url).toBe(registerUrl);
    expect(requests[0].credentials).toBe('include');
    expect(await requests[0].json()).toEqual({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      password: 'secret',
      confirmPassword: 'secret',
      role: 'teacher',
    });
  });

  it('submits the selected student role and encodes the email returned by the API', async () => {
    server.use(
      http.post(registerUrl, () =>
        HttpResponse.json(
          {
            user: { ...registerResponse.user, role: 'student', email: 'ada+school@example.com' },
          },
          { status: 201 },
        ),
      ),
    );
    const { user, signUp, requests } = await renderPage();
    const student = screen.getByRole('radio', { name: 'Student' });
    await user.click(student);
    expect(student).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Teacher' })).not.toBeChecked();
    await signUp();

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith('/verify-email?email=ada%2Bschool%40example.com'),
    );
    expect(await requests[0].json()).toMatchObject({ role: 'student' });
  });

  it('can reveal the confirmation independently of the password', async () => {
    const { user, password, confirmation } = await renderPage();
    await user.type(password, 'secret');
    await user.type(confirmation, 'secret');
    expect(confirmation).toHaveAttribute('type', 'password');

    const [, showConfirmation] = screen.getAllByRole('button', { name: 'Show password' });
    await user.click(showConfirmation);
    expect(confirmation).toHaveAttribute('type', 'text');
    expect(confirmation).toHaveValue('secret');
    expect(password).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(confirmation).toHaveAttribute('type', 'password');
    expect(confirmation).toHaveValue('secret');
  });

  it('blocks empty submissions and shows validation feedback for each field', async () => {
    const { user, submit, requests } = await renderPage();
    await user.click(submit);
    expect(
      await screen.findByText('First name should be at least 2 characters long'),
    ).toBeVisible();
    expect(screen.getByText('Last name should be at least 2 characters long')).toBeVisible();
    expect(screen.getByText('Email is required')).toBeVisible();
    expect(screen.getByText('Password is required')).toBeVisible();
    expect(
      screen.getByText('Password confirmation should be at least 6 characters long'),
    ).toBeVisible();
    expect(requests).toHaveLength(0);
  });

  it('validates trimmed lengths and email format before posting', async () => {
    const { user, firstName, lastName, email, password, confirmation, submit, requests } =
      await renderPage();
    await user.type(firstName, ' A ');
    await user.type(lastName, ' L ');
    await user.type(email, 'ada@example');
    await user.type(password, ' short ');
    await user.type(confirmation, 'short');
    await user.click(submit);
    expect(await screen.findByText('Invalid email format')).toBeVisible();
    expect(screen.getByText('First name should be at least 2 characters long')).toBeVisible();
    expect(screen.getByText('Last name should be at least 2 characters long')).toBeVisible();
    expect(screen.getByText('Password should be at least 6 characters long')).toBeVisible();
    expect(
      screen.getByText('Password confirmation should be at least 6 characters long'),
    ).toBeVisible();
    expect(requests).toHaveLength(0);
  });

  it('allows submission after correcting a mismatched confirmation', async () => {
    const { user, signUp, confirmation, requests } = await renderPage();
    await signUp('ada@example.com', 'different');
    expect(await screen.findByRole('alert')).toHaveTextContent("Passwords don't match");
    expect(requests).toHaveLength(0);

    await user.clear(confirmation);
    await user.type(confirmation, 'secret{Enter}');
    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith('/verify-email?email=ada%40example.com'),
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('rejects overlong names, email and passwords before posting', async () => {
    const { user, firstName, lastName, email, password, confirmation, submit, requests } =
      await renderPage();
    for (const field of [firstName, lastName]) {
      await user.click(field);
      await user.paste('a'.repeat(101));
    }
    await user.click(email);
    await user.paste('a'.repeat(244) + '@example.com');
    for (const field of [password, confirmation]) {
      await user.click(field);
      await user.paste('x'.repeat(256));
    }
    await user.click(submit);
    expect(await screen.findByText('First name should not exceed 100 characters')).toBeVisible();
    expect(screen.getByText('Last name should not exceed 100 characters')).toBeVisible();
    expect(screen.getByText('Email should not exceed 255 characters')).toBeVisible();
    expect(screen.getByText('Password should not exceed 255 characters')).toBeVisible();
    expect(
      screen.getByText('Password confirmation should not exceed 255 characters'),
    ).toBeVisible();
    expect(requests).toHaveLength(0);
  });

  it('prevents a second submission while registration is pending', async () => {
    const pending = Promise.withResolvers<void>();
    server.use(
      http.post(registerUrl, async () => {
        await pending.promise;
        return HttpResponse.json(registerResponse, { status: 201 });
      }),
    );
    const { user, signUp, submit, requests } = await renderPage();
    try {
      await signUp();
      await waitFor(() => expect(submit).toBeDisabled());
      await user.click(submit);
      expect(replace).not.toHaveBeenCalled();
    } finally {
      pending.resolve();
    }
    await waitFor(() => expect(replace).toHaveBeenCalledTimes(1));
    expect(requests).toHaveLength(1);
  });

  it('shows an email conflict inline and lets the user retry with another email', async () => {
    server.use(
      http.post(
        registerUrl,
        () =>
          HttpResponse.json(
            { errorCode: 'EMAIL_IN_USE', message: 'User with this email already exists' },
            { status: 409 },
          ),
        { once: true },
      ),
    );
    const { user, signUp, email, submit, requests } = await renderPage();
    await signUp('taken@example.com');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'User with this email already exists',
    );
    expect(toast.error).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
    expect(submit).toBeEnabled();

    await user.clear(email);
    await user.type(email, 'ada@example.com');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(submit);
    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith('/verify-email?email=ada%40example.com'),
    );
    expect(await requests[1].json()).toMatchObject({ email: 'ada@example.com' });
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
      'malformed response',
      () => HttpResponse.text('Bad Gateway', { status: 502 }),
      'Internal server error',
    ],
    ['network failure', () => HttpResponse.error(), 'Internal server error'],
  ] as const)(
    'reports a %s and keeps the form available for retry',
    async (_, respond, message) => {
      server.use(http.post(registerUrl, respond));
      const { signUp, submit, email } = await renderPage();
      await signUp();

      await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
      expect(submit).toBeEnabled();
      expect(email).toHaveValue('ada@example.com');
      expect(replace).not.toHaveBeenCalled();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    },
  );
});
