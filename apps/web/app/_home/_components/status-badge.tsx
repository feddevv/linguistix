import { cn } from '@/lib/utils';

const tones = {
  secondary: 'border bg-secondary text-secondary-foreground',
  outline: 'border bg-card text-muted-foreground',
  success: 'bg-success text-success-foreground',
  warning: 'bg-warning text-warning-foreground',
};

interface StatusBadgeProps {
  readonly tone?: keyof typeof tones;
  readonly children: string;
}

export function StatusBadge({ tone = 'secondary', children }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-full px-2.5 py-0.5 text-label-md whitespace-nowrap',
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
