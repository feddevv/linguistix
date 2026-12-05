import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Providers from './Providers';

const focusRing =
  'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-6">
          <Link
            href="/"
            className={`inline-flex items-center gap-2 p-1 text-label-lg text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground ${focusRing}`}
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to home
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-6 py-8">
        <Providers>{children}</Providers>
      </main>
    </div>
  );
}
