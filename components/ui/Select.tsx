import { SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export default function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        'w-full rounded-md border border-border bg-panel2 px-3 py-2 text-sm text-text focus:border-red focus:outline-none',
        props.className
      )}
    />
  );
}
