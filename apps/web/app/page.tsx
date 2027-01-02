import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { features, home, room } from './_home/content';
import { Features } from './_home/_components/features';
import { RoomPreview } from './_home/_components/room-preview';
import { ThemeButton } from './_home/_components/theme-button';
import AuthHydrate from '@/features/auth/components/AuthHydrate';
import UserMenu, { GuestOnly } from './_home/_components/user-menu';

export const metadata: Metadata = {
  title: 'Home',
};

export default function HomePage() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link
            href="/"
            className="focus-ring inline-flex items-center gap-2 font-heading text-title-lg"
          >
            <Image
              src="/logo.svg"
              alt=""
              width={32}
              height={32}
              className="size-8 object-contain"
            />
            <span className="max-[400px]:sr-only">{home.brand}</span>
          </Link>
          <nav aria-label="Primary actions" className="flex items-center gap-2">
            <ThemeButton />
            <AuthHydrate>
              <UserMenu />
            </AuthHydrate>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
            <h1 className="font-heading text-display-lg-mobile text-balance md:text-display-lg">
              {home.headline}
            </h1>
            <p className="max-w-2xl text-body-lg text-pretty text-muted-foreground">
              {home.introduction}
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-1">
              <AuthHydrate>
                <GuestOnly>
                  <Button asChild className="h-10 px-6 text-label-lg">
                    <Link href="/register">{home.create}</Link>
                  </Button>
                </GuestOnly>
              </AuthHydrate>
              <Button asChild variant="outline" className="h-10 px-6 text-label-lg">
                <a href="#features">{home.learn}</a>
              </Button>
            </div>
          </div>
          <RoomPreview preview={room} />
        </section>

        <Features content={features} />

        <section className="mx-auto max-w-6xl px-6 pb-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border bg-muted p-6 sm:p-8 md:flex-row md:items-center">
            <div className="max-w-xl space-y-1">
              <h2 className="font-heading text-headline-md text-balance">{home.invitation}</h2>
              <p className="text-body-md text-pretty text-muted-foreground">{home.offer}</p>
            </div>
            <AuthHydrate>
              <GuestOnly>
                <Button asChild className="h-10 px-6 text-label-lg">
                  <Link href="/register">{home.createFree}</Link>
                </Button>
              </GuestOnly>
            </AuthHydrate>
          </div>
        </section>
      </main>

      <footer className="border-t text-body-sm text-muted-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 p-6">
          <span>{home.copyright}</span>
          <div className="flex flex-wrap gap-6">
            <a href="#features" className="focus-ring hover:text-foreground">
              {home.features}
            </a>
            {home.footer.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
}
