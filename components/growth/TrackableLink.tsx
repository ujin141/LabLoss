'use client';

import Link, { LinkProps } from 'next/link';
import { ReactNode } from 'react';
import { trackFunnelEvent } from '@/lib/funnel-client';

export default function TrackableLink({
  href,
  className,
  children,
  source,
  variant,
}: LinkProps & {
  className?: string;
  children: ReactNode;
  source: string;
  variant: 'A' | 'B';
}) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() =>
        trackFunnelEvent({
          event: 'cta_click',
          source,
          variant,
          meta: { href: typeof href === 'string' ? href : String(href?.pathname || '') },
        })
      }
    >
      {children}
    </Link>
  );
}
