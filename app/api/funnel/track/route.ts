import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

const ALLOWED_EVENTS = new Set([
  'page_view',
  'cta_click',
  'lead_submit',
  'signup_complete',
  'checkout_start',
  'checkout_complete',
  'portal_open',
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const event = String(body?.event || '');
    const source = String(body?.source || 'unknown');
    const variant = String(body?.variant || 'A');
    const meta = body?.meta && typeof body.meta === 'object' ? body.meta : {};

    if (!ALLOWED_EVENTS.has(event)) {
      return NextResponse.json({ error: 'Invalid event' }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    await adminClient.from('audit_events').insert({
      user_id: user?.id ?? null,
      action: 'FUNNEL_EVENT',
      resource_type: 'funnel',
      resource_id: event,
      details: {
        event,
        source,
        variant,
        meta,
      },
      ip_address: req.ip ?? req.headers.get('x-forwarded-for') ?? '',
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}
