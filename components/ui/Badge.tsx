import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'default' | 'outline';

export default function Badge({
  children,
  className,
  variant = 'default',
}: {
  children: ReactNode;
  className?: string;
  variant?: Variant;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted',
        variant === 'outline' && 'border border-border bg-transparent',
        variant === 'default' && 'border border-border bg-panel2',
        className
      )}
    >
      {children}
    </span>
  );
}
