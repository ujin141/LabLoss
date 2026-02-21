import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { FREE_PRIVATE_LOG_LIMIT } from '@/lib/constants';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ privateLogLimit: FREE_PRIVATE_LOG_LIMIT, privateLogCount: 0, isPro: false });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier')
    .eq('id', user.id)
    .single();

  const isPro = profile?.subscription_tier === 'pro' || profile?.subscription_tier === 'admin';
  const privateLogLimit = isPro ? null : FREE_PRIVATE_LOG_LIMIT;

  const { count } = await supabase
    .from('logs')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('visibility', 'private');

  return NextResponse.json({
    privateLogLimit,
    privateLogCount: count ?? 0,
    isPro,
  });
}
