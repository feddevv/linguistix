import { redirect } from 'next/navigation';
import { getUserOnServer } from './api/get-user-on-server';

export async function requireAuth() {
  const user = await getUserOnServer();

  if (!user) {
    return redirect('/login');
  }

  return user;
}

export async function requireGuest() {
  const user = await getUserOnServer();

  if (user) {
    return redirect('/');
  }

  return user;
}
