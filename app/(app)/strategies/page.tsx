import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { constructMetadata } from '@/lib/seo/metadata';
import Card from '@/components/ui/Card';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Trading Strategies - LabLoss',
  description: 'Explore investment strategies documented by the LabLoss community.',
});

export default async function StrategiesPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: logs } = await supabase
    .from('logs')
    .select('strategy_slug, pnl, outcome')
    .eq('visibility', 'public');

  const strategies = logs?.reduce((acc: Record<string, { count: number; pnl: number; wins: number }>, log) => {
    const slug = log.strategy_slug || 'uncategorized';
    acc[slug] = acc[slug] || { count: 0, pnl: 0, wins: 0 };
    acc[slug].count += 1;
    acc[slug].pnl += Number(log.pnl || 0);
    if (log.outcome === 'win') acc[slug].wins += 1;
    return acc;
  }, {}) || {};

  const fallback = [
    { slug: 'swing-trading', count: 12, pnl: 940, wins: 7 },
    { slug: 'scalping', count: 10, pnl: -180, wins: 5 },
    { slug: 'macro', count: 8, pnl: 620, wins: 5 },
    { slug: 'value-investing', count: 6, pnl: 410, wins: 4 },
    { slug: 'mean-reversion', count: 9, pnl: 210, wins: 5 },
  ];

  const rows =
    Object.keys(strategies).length > 0
      ? Object.entries(strategies)
          .map(([slug, value]) => ({ slug, ...value }))
          .sort((a, b) => b.count - a.count)
      : fallback;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-text">{t(locale, '전략 페이지', 'Strategies')}</h1>
        <p className="mt-1 text-sm text-muted">
          {t(locale, '전략별 로그 수, 승률, 순손익을 한눈에 확인하세요.', 'Compare volume, win-rate and net PnL by strategy.')}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ slug, count, pnl, wins }) => (
          <Link
            key={slug}
            href={`/strategies/${slug}`}
            className="block"
          >
            <Card className="h-full border-border bg-panel2 transition hover:border-red">
              <h2 className="font-display text-xl font-semibold capitalize text-text">{slug.replace(/-/g, ' ')}</h2>
              <p className="mt-2 text-sm text-muted">{count} {t(locale, '개 로그', 'public logs')}</p>
              <p className="mt-2 text-sm text-muted">
                {t(locale, '승률', 'Win Rate')}: {count > 0 ? Math.round((wins / count) * 100) : 0}%
              </p>
              <p className={`tabular mt-2 text-sm font-semibold ${pnl >= 0 ? 'text-text' : 'text-red'}`}>
                {t(locale, '순손익', 'Net PnL')}: ${pnl.toFixed(2)}
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
