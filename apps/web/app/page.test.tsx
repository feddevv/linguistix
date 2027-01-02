import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { meUrl } from '@/test/mocks/handlers/auth';
import { server } from '@/test/mocks/server';
import HomePage from './page';

vi.mock('@/features/auth/components/AuthHydrate', () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

function renderHome() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <HomePage />
    </QueryClientProvider>,
  );
}

function expectNoGuestLinks() {
  expect(screen.queryAllByRole('link', { name: /log in|get started|create a room/i })).toHaveLength(
    0,
  );
}

describe('homepage session', () => {
  it('shows both room links and account actions to guests', async () => {
    server.use(
      http.get(meUrl, () => HttpResponse.json({ errorCode: 'UNAUTHORIZED' }, { status: 401 })),
    );
    renderHome();
    expect(await screen.findByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
    for (const name of ['Get Started', 'Create a Room', 'Create a Room Free']) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/register');
    }
    expect(screen.getByRole('button', { name: 'Change theme' })).toBeVisible();
  });

  it('keeps the theme switch and hides guest actions during loading and after sign-in', async () => {
    renderHome();
    expectNoGuestLinks();
    expect(await screen.findByText('Profile')).toBeVisible();
    expectNoGuestLinks();
    expect(screen.getByRole('button', { name: 'Change theme' })).toBeVisible();
  });

  it('offers a retry instead of guest actions when the profile request fails', async () => {
    const user = userEvent.setup();
    server.use(http.get(meUrl, () => new HttpResponse(null, { status: 500 }), { once: true }));
    renderHome();
    const retry = await screen.findByRole('button', { name: 'Retry session check' });
    expectNoGuestLinks();
    await user.click(retry);
    expect(await screen.findByText('Profile')).toBeVisible();
  });
});
