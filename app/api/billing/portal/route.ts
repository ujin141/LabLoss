import { createClient } from '@/lib/supabase/server';
import { stripe } from '@/lib/billing/stripe';
import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/supabase/admin';
import { isMorStubProvider } from '@/lib/billing/provider';
import { createMorStubPortalUrl } from '@/lib/billing/mor_stub';

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const { data: profile } = await supabase.from('profiles').select('stripe_customer_id').eq('id', user.id).single();

  if (!profile?.stripe_customer_id) {
    return new NextResponse('Not subscribed', { status: 400 });
  }

  try {
    await adminClient.from('audit_events').insert({
      user_id: user.id,
      action: 'FUNNEL_EVENT',
      resource_type: 'funnel',
      resource_id: 'portal_open',
      details: {
        event: 'portal_open',
        source: 'settings_subscription',
        variant: 'A',
      },
      ip_address: req.ip ?? req.headers.get('x-forwarded-for') ?? '',
    });

    if (isMorStubProvider()) {
      const stubUrl = createMorStubPortalUrl({
        appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        userId: user.id,
      });
      return NextResponse.redirect(stubUrl, 303);
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings`,
    });

    if (!session.url) throw new Error('No session URL');
    return NextResponse.redirect(session.url, 303);
  } catch (err: any) {
    console.error(err);
    return new NextResponse(err.message, { status: 500 });
  }
}
