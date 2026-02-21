'use client';

export type FunnelEventName =
  | 'page_view'
  | 'cta_click'
  | 'lead_submit'
  | 'signup_complete'
  | 'checkout_start'
  | 'checkout_complete'
  | 'portal_open';

export async function trackFunnelEvent(payload: {
  event: FunnelEventName;
  source: string;
  variant?: 'A' | 'B';
  meta?: Record<string, unknown>;
}) {
  try {
    await fetch('/api/funnel/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch {
    // no-op by design: tracking must never block UX
  }
}
