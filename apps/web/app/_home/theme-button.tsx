'use client';

import { SunMoon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';

export function ThemeButton() {
  const { theme, setTheme } = useTheme();
  return (
    <Button
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      type="button"
      variant="ghost"
      size="icon-lg"
      aria-label="Change theme"
    >
      <SunMoon aria-hidden="true" className="size-5" />
    </Button>
  );
}
