import { stripe } from '@/lib/billing/stripe';
import { NextRequest, NextResponse } from 'next/server';
import { adminClient } from '@/lib/supabase/admin';
import { isMorStubProvider } from '@/lib/billing/provider';
import { createMorStubCheckoutUrl } from '@/lib/billing/mor_stub';
import { requireAuthenticatedUser } from '@/lib/security/authz';
import { checkRateLimit } from '@/lib/security/rateLimit';

export async function POST(req: NextRequest) {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;
  const { user } = auth;

  const rl = checkRateLimit({
    key: `api:billing:checkout:${user.id}`,
    limit: 10,
    windowMs: 60_000,
  });
  if (!rl.ok) {
    return new NextResponse('Too many requests', { status: 429 });
  }

  const formData = await req.formData();
  const priceId = formData.get('priceId') as string;
  const rawVariant = (formData.get('abVariant') as string) || 'A';
  const abVariant = rawVariant === 'B' ? 'B' : 'A';

  if (!priceId) {
    return new NextResponse('Missing priceId', { status: 400 });
  }

  const allowedPriceId = process.env.STRIPE_PRICE_ID_PRO_MONTHLY;
  if (!allowedPriceId || priceId !== allowedPriceId) {
    return new NextResponse('Invalid priceId', { status: 400 });
  }

  try {
    await adminClient.from('audit_events').insert({
      user_id: user.id,
      action: 'FUNNEL_EVENT',
      resource_type: 'funnel',
      resource_id: 'checkout_start',
      details: {
        event: 'checkout_start',
        source: 'pricing_checkout_form',
        variant: abVariant,
      },
      ip_address: req.ip ?? req.headers.get('x-forwarded-for') ?? '',
    });

    if (isMorStubProvider()) {
      const stubUrl = createMorStubCheckoutUrl({
        appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        userId: user.id,
        priceId,
        abVariant,
      });
      return NextResponse.redirect(stubUrl, 303);
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer_email: user.email,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      metadata: {
        userId: user.id,
        abVariant,
      },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?canceled=true`,
    });

    if (!session.url) throw new Error('No session URL');
    return NextResponse.redirect(session.url, 303);
  } catch (err: any) {
    console.error(err);
    return new NextResponse(err.message, { status: 500 });
  }
}
