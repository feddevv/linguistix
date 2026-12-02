import { redirect } from 'next/navigation';

// Temporary until the landing page is built.
export default function Home() {
  redirect('/login');
}
