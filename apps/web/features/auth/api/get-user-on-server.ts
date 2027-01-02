import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { getUser } from './get-user';

export async function getUserOnServer() {
  // Partial prefetches can read cookies. Wait for a real request before fetching
  // the profile and letting TanStack Query timestamp the hydrated session.
  await connection();
  const token = (await cookies()).get('accessToken')?.value;
  return token ? getUser(token) : null;
}
