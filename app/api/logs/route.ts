import { NextRequest, NextResponse } from 'next/server';
import { FREE_PRIVATE_LOG_LIMIT } from '@/lib/constants';
import { requireAuthenticatedUser } from '@/lib/security/authz';
import { checkRateLimit } from '@/lib/security/rateLimit';

export async function POST(req: NextRequest) {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;
  const { user, supabase } = auth;

  const rl = checkRateLimit({
    key: `api:logs:create:${user.id}`,
    limit: 40,
    windowMs: 60_000,
  });
  if (!rl.ok) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  let body: {
    title: string;
    thesis?: string;
    lessons?: string;
    asset_symbol: string;
    strategy_slug: string;
    link?: string;
    visibility: 'private' | 'public';
    outcome?: string;
    pnl?: number;
    log_type?: 'trade' | 'backtest';
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { title, thesis, lessons, asset_symbol, strategy_slug, link, visibility, outcome, pnl, log_type } = body;
  if (!title || !asset_symbol || !strategy_slug || !visibility) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier')
    .eq('id', user.id)
    .single();

  const isPro = profile?.subscription_tier === 'pro' || profile?.subscription_tier === 'admin';

  if (visibility === 'private' && !isPro) {
    const { count } = await supabase
      .from('logs')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('visibility', 'private');
    if ((count ?? 0) >= FREE_PRIVATE_LOG_LIMIT) {
      return NextResponse.json(
        { error: 'Private log limit reached. Upgrade to Pro for unlimited private logs.' },
        { status: 403 }
      );
    }
  }

  const insertPayload: Record<string, unknown> = {
    user_id: user.id,
    title,
    thesis: thesis ?? '',
    lessons: lessons ?? '',
    asset_symbol: (asset_symbol as string).toUpperCase(),
    strategy_slug: (strategy_slug as string).toLowerCase(),
    link: link || null,
    visibility,
    is_public: visibility === 'public',
    outcome: outcome || 'pending',
    pnl: pnl ?? 0,
  };

  insertPayload.log_type = log_type === 'backtest' && isPro ? 'backtest' : 'trade';

  const { data, error } = await supabase.from('logs').insert(insertPayload).select('id').single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ id: data.id });
}
