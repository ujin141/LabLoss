import { TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export default function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        'w-full rounded-md border border-border bg-panel2 px-3 py-2 text-sm text-text placeholder:text-muted focus:border-red focus:outline-none',
        props.className
      )}
    />
  );
}
