import type { Metadata } from 'next';
import { Instrument_Sans, Mulish, Spline_Sans_Mono } from 'next/font/google';
import './globals.css';
import Providers from './providers';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';

const mulish = Mulish({
  variable: '--font-mulish',
  subsets: ['latin'],
});

const instrumentSans = Instrument_Sans({
  variable: '--font-instrument-sans',
  subsets: ['latin'],
});

const splineSansMono = Spline_Sans_Mono({
  variable: '--font-spline-sans-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'Linguistix',
    template: '%s — Linguistix',
  },
  description: 'A shared workspace for language teachers and students.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${mulish.variable} ${instrumentSans.variable} ${splineSansMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>
          <ThemeProvider>{children}</ThemeProvider>
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
