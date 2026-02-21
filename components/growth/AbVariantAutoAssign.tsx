'use client';

import { useEffect } from 'react';

export default function AbVariantAutoAssign() {
  useEffect(() => {
    // Refresh A/B assignment periodically so winner-lock can propagate.
    fetch('/api/ab/assign', { method: 'GET', cache: 'no-store' }).catch(() => undefined);
  }, []);

  return null;
}
