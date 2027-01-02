'use client';

import { Button } from '@/components/ui/button';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p role="alert">We couldn’t load this page. Please try again.</p>
      <Button onClick={() => retry()} className="h-10 text-label-lg">
        Try again
      </Button>
    </main>
  );
}
