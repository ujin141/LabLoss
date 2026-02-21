import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/billing/stripe';
import { adminClient } from '@/lib/supabase/admin';
import Stripe from 'stripe';
import { isMorStubProvider } from '@/lib/billing/provider';

export async function POST(req: NextRequest) {
  if (isMorStubProvider()) {
    return new NextResponse('mor_stub webhook skipped', { status: 200 });
  }

  const body = await req.text();
  const sig = headers().get('stripe-signature');

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig!, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
  }

  const session = event.data.object as Stripe.Checkout.Session;

  if (event.type === 'checkout.session.completed') {
    const subscription = (await stripe.subscriptions.retrieve(session.subscription as string)) as any;
    const userId = session.metadata?.userId;
    const abVariant = session.metadata?.abVariant || 'A';

    if (userId) {
      await adminClient.from('profiles').update({
        subscription_tier: 'pro',
        stripe_customer_id: session.customer as string,
      }).eq('id', userId);

      await adminClient.from('subscriptions').insert({
        id: subscription.id,
        user_id: userId,
        status: subscription.status,
        price_id: subscription.items.data[0].price.id,
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      });

      await adminClient.from('audit_events').insert({
        user_id: userId,
        action: 'FUNNEL_EVENT',
        resource_type: 'funnel',
        resource_id: 'checkout_complete',
        details: {
          event: 'checkout_complete',
          source: 'stripe_webhook',
          variant: abVariant,
          subscription_id: subscription.id,
        },
      });
    }
  }

  if (event.type === 'customer.subscription.updated') {
    const subscription = event.data.object as any;
    // Find user by stripe_customer_id if needed, but we store subscription ID
    await adminClient.from('subscriptions').upsert({
      id: subscription.id,
      status: subscription.status,
      price_id: subscription.items.data[0].price.id,
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
    });
  }

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription;
    await adminClient.from('subscriptions').update({ status: 'canceled' }).eq('id', subscription.id);
    
    // Find user and downgrade
    // This requires a lookup.
    const { data: subData } = await adminClient.from('subscriptions').select('user_id').eq('id', subscription.id).single();
    if (subData) {
        await adminClient.from('profiles').update({ subscription_tier: 'free' }).eq('id', subData.user_id);
    }
  }

  return new NextResponse('Received', { status: 200 });
}
