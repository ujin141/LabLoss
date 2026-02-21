import { createClient } from '@/lib/supabase/server';
import { adminClient } from '@/lib/supabase/admin';
import { NextRequest, NextResponse } from 'next/server';
import { BLOG_POSTS } from '@/lib/blog-data';

const STRATEGIES = ['swing-trading', 'scalping', 'value-investing', 'macro', 'mean-reversion', 'breakout'];
const ASSETS = ['BTC', 'ETH', 'SOL', 'TSLA', 'AAPL', 'NVDA', 'SPY', 'QQQ', 'GLD', 'EURUSD', 'USDKRW', 'XAUUSD'];

async function runSeed(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret');
  if (!secret || secret !== process.env.REVALIDATE_SECRET) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new NextResponse('Login required', { status: 400 });
  }

  const { data: oldLogs } = await adminClient
    .from('logs')
    .select('id')
    .eq('user_id', user.id)
    .ilike('title', '[SEED]%');

  if (oldLogs && oldLogs.length > 0) {
    await adminClient.from('logs').delete().in(
      'id',
      oldLogs.map((row) => row.id)
    );
  }

  await adminClient
    .from('reports')
    .delete()
    .eq('reporter_id', user.id)
    .ilike('reason', '[SEED]%');

  const now = Date.now();
  const logsPayload = Array.from({ length: 48 }).map((_, index) => {
    const strategy = STRATEGIES[index % STRATEGIES.length];
    const asset = ASSETS[index % ASSETS.length];
    const outcome = index % 5 === 0 ? 'breakeven' : index % 2 === 0 ? 'win' : 'loss';
    const pnlBase = (index % 2 === 0 ? 1 : -1) * (120 + (index % 9) * 47);

    return {
      user_id: user.id,
      title: `[SEED] ${asset} ${strategy} research #${index + 1}`,
      thesis:
        `LabLoss research memo #${index + 1}. ` +
        'Primary setup includes liquidity sweep confirmation, session bias alignment, and risk-defined invalidation. ' +
        'Entry is permitted only after structure reclaim with volume support and no emotional override.',
      lessons:
        `Review note #${index + 1}. ` +
        'Execution quality improved when risk stayed fixed and stop widening was prevented. ' +
        'Next iteration keeps journaling strict, limits impulsive re-entry, and validates trigger quality before size-up.',
      asset_symbol: asset,
      strategy_slug: strategy,
      visibility: 'public',
      is_public: true,
      outcome,
      pnl: pnlBase,
      view_count: 30 + index * 7,
      created_at: new Date(now - index * 1000 * 60 * 60 * 11).toISOString(),
    };
  });

  const { data: insertedLogs, error: logsError } = await adminClient
    .from('logs')
    .insert(logsPayload)
    .select('id, title');

  if (logsError) {
    return new NextResponse(`Seed failed (logs): ${logsError.message}`, { status: 500 });
  }

  const commentPayload = (insertedLogs || []).slice(0, 24).map((log, idx) => ({
    log_id: log.id,
    user_id: user.id,
    content:
      idx % 2 === 0
        ? '[SEED] Stop kept fixed. Better than prior week. Evidence quality improved.'
        : '[SEED] Risk plan respected. Entry trigger was delayed correctly and avoided chase.',
    created_at: new Date(now - idx * 1000 * 60 * 45).toISOString(),
  }));

  const { error: commentsError } = await adminClient.from('comments').insert(commentPayload);
  if (commentsError) {
    return new NextResponse(`Seed failed (comments): ${commentsError.message}`, { status: 500 });
  }

  const reportPayload = (insertedLogs || []).slice(0, 6).map((log, idx) => ({
    reporter_id: user.id,
    target_type: 'log',
    target_id: log.id,
    reason: `[SEED] moderation review case #${idx + 1}`,
    status: idx % 2 === 0 ? 'pending' : 'resolved',
  }));

  const { error: reportsError } = await adminClient.from('reports').insert(reportPayload);
  if (reportsError) {
    return new NextResponse(`Seed failed (reports): ${reportsError.message}`, { status: 500 });
  }

  const seoRows = [
    { path: '/', type: 'static', title: 'LabLoss - No signals. Only evidence.', description: 'Evidence-based research logs and analytics.', priority: 1, is_indexable: true },
    { path: '/feed', type: 'static', title: 'LabLoss Feed', description: 'Live public research feed.', priority: 0.9, is_indexable: true },
    { path: '/strategies', type: 'strategy', title: 'LabLoss Strategies', description: 'Programmatic strategy pages.', priority: 0.8, is_indexable: true },
    { path: '/assets', type: 'asset', title: 'LabLoss Assets', description: 'Asset-level research pages.', priority: 0.8, is_indexable: true },
    { path: '/blog', type: 'blog', title: 'LabLoss Blog', description: 'Research process and discipline.', priority: 0.7, is_indexable: true },
    ...BLOG_POSTS.map((post) => ({
      path: `/blog/${post.slug}`,
      type: 'blog',
      title: post.title,
      description: post.excerpt,
      priority: 0.75,
      is_indexable: true,
    })),
    ...STRATEGIES.map((slug) => ({
      path: `/strategies/${slug}`,
      type: 'strategy',
      title: `LabLoss ${slug.replace(/-/g, ' ')} strategy`,
      description: `Evidence-driven logs for ${slug.replace(/-/g, ' ')}.`,
      priority: 0.65,
      is_indexable: true,
    })),
    ...ASSETS.slice(0, 10).map((symbol) => ({
      path: `/assets/${symbol.toLowerCase()}`,
      type: 'asset',
      title: `LabLoss ${symbol} research`,
      description: `Structured research logs for ${symbol}.`,
      priority: 0.62,
      is_indexable: true,
    })),
  ];

  const { error: seoError } = await adminClient.from('seo_pages').upsert(seoRows, { onConflict: 'path' });
  if (seoError) {
    return new NextResponse(`Seed failed (seo_pages): ${seoError.message}`, { status: 500 });
  }

  const contentRows = [
    {
      key: 'homepage_hero',
      content: {
        headline: 'No signals. Only evidence.',
        subheadline: 'Most traders repeat mistakes. Researchers do not.',
        cta_primary: 'Join LabLoss',
        cta_secondary: 'View Feed',
      },
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    },
    {
      key: 'rules',
      content: {
        title: 'LabLoss Rules',
        items: [
          'No signal calls',
          'No promotional content',
          'Post evidence and post-mortem only',
          'Protect privacy and stay anonymized',
        ],
      },
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    },
    {
      key: 'pricing',
      content: {
        free_price: 0,
        pro_price: 29,
        currency: 'USD',
        billing_cycle: 'monthly',
        upgrade_text: 'Upgrade to LabLoss Pro',
      },
      updated_by: user.id,
      updated_at: new Date().toISOString(),
    },
  ];

  const { error: contentError } = await adminClient.from('site_content').upsert(contentRows, { onConflict: 'key' });
  if (contentError) {
    return new NextResponse(`Seed failed (site_content): ${contentError.message}`, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    message: 'Seed completed',
    counts: {
      logs: logsPayload.length,
      comments: commentPayload.length,
      reports: reportPayload.length,
      seo_pages: seoRows.length,
      site_content: contentRows.length,
    },
  });
}

export async function GET(req: NextRequest) {
  return runSeed(req);
}

export async function POST(req: NextRequest) {
  return runSeed(req);
}
