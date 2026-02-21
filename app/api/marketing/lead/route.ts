import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/supabase/admin';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const source = String(body?.source || 'landing_unknown').trim();

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
    }

    const userAgent = request.headers.get('user-agent') ?? '';
    const ipAddress = request.ip ?? request.headers.get('x-forwarded-for') ?? '';

    const { error } = await adminClient.from('audit_events').insert({
      action: 'LEAD_CAPTURE',
      resource_type: 'marketing_lead',
      resource_id: email,
      details: {
        email,
        source,
        user_agent: userAgent,
      },
      ip_address: ipAddress,
    });

    if (error) {
      return NextResponse.json({ ok: true, queued: true });
    }

    return NextResponse.json({ ok: true, queued: false });
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}
