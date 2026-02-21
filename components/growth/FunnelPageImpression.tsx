'use client';

import { useEffect } from 'react';
import { trackFunnelEvent } from '@/lib/funnel-client';

export default function FunnelPageImpression({
  source,
  variant,
}: {
  source: string;
  variant: 'A' | 'B';
}) {
  useEffect(() => {
    const key = `funnel_page_view_${source}_${variant}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    trackFunnelEvent({
      event: 'page_view',
      source,
      variant,
    });
  }, [source, variant]);

  return null;
}
