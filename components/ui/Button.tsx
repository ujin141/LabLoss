import { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost';

export function buttonClasses(variant: Variant = 'primary') {
  return cn(
    'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
    variant === 'primary' && 'bg-red text-text hover:opacity-90',
    variant === 'secondary' && 'border border-border bg-panel2 text-text hover:border-red',
    variant === 'ghost' && 'text-muted hover:text-text'
  );
}

export default function Button({
  variant = 'primary',
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
}) {
  return (
    <button
      className={cn(buttonClasses(variant), className)}
      {...props}
    >
      {children}
    </button>
  );
}
