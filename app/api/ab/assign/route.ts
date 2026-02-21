import { NextResponse } from 'next/server';
import { adminClient } from '@/lib/supabase/admin';
import { AB_COOKIE_KEY, AB_MODE_COOKIE_KEY, pickVariantByMab } from '@/lib/ab';

export async function GET() {
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString();
  const { data: rows } = await adminClient
    .from('audit_events')
    .select('resource_id, details')
    .eq('action', 'FUNNEL_EVENT')
    .in('resource_id', ['checkout_start', 'checkout_complete'])
    .gte('created_at', since)
    .limit(5000);

  let startsA = 0;
  let startsB = 0;
  let completesA = 0;
  let completesB = 0;

  for (const row of rows || []) {
    const v = row?.details?.variant === 'B' ? 'B' : 'A';
    if (row.resource_id === 'checkout_start') {
      if (v === 'A') startsA += 1;
      else startsB += 1;
    }
    if (row.resource_id === 'checkout_complete') {
      if (v === 'A') completesA += 1;
      else completesB += 1;
    }
  }

  const selected = pickVariantByMab({
    startsA,
    startsB,
    completesA,
    completesB,
  });

  const response = NextResponse.json({
    ok: true,
    variant: selected.variant,
    mode: selected.mode,
    samples: {
      startsA,
      startsB,
      completesA,
      completesB,
    },
    rates: selected.rates,
  });

  response.cookies.set(AB_COOKIE_KEY, selected.variant, {
    maxAge: 60 * 60 * 24 * 30,
    httpOnly: false,
    sameSite: 'lax',
    path: '/',
  });
  response.cookies.set(AB_MODE_COOKIE_KEY, selected.mode, {
    maxAge: 60 * 60 * 24 * 30,
    httpOnly: false,
    sameSite: 'lax',
    path: '/',
  });

  return response;
}
