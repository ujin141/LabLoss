import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export default function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-panel p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.01)]',
        className
      )}
    >
      {children}
    </div>
  );
}
