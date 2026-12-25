'use client';

import { useTheme } from 'next-themes';
import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';

import { EclipseIcon } from '@/components/icons/eclipse-icon';
import { Button } from '@/components/ui/button';
import './theme-button.css';

export function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();

  async function changeTheme(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    if (root.hasAttribute('data-theme-reveal')) return;

    const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    if (
      !document.startViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setTheme(nextTheme);
      return;
    }

    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    root.setAttribute('data-theme-reveal', '');
    root.style.setProperty('--reveal-origin', `${x}px ${y}px`);
    root.style.setProperty('--reveal-radius', `${radius}px`);
    try {
      const transition = document.startViewTransition(() => flushSync(() => setTheme(nextTheme)));
      await transition.finished;
    } finally {
      root.removeAttribute('data-theme-reveal');
      root.style.removeProperty('--reveal-origin');
      root.style.removeProperty('--reveal-radius');
    }
  }

  return (
    <Button
      onClick={changeTheme}
      type="button"
      variant="ghost"
      size="icon-lg"
      aria-label="Change theme"
      className="transition-none"
    >
      <EclipseIcon />
    </Button>
  );
}
