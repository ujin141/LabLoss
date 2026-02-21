import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { constructMetadata } from '@/lib/seo/metadata';
import Card from '@/components/ui/Card';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Assets - LabLoss',
  description: 'Tracked assets across public research logs.',
});

export default async function AssetsPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: logs } = await supabase
    .from('logs')
    .select('asset_symbol, pnl, outcome')
    .eq('visibility', 'public');

  const assets = logs?.reduce((acc: Record<string, { count: number; pnl: number; wins: number }>, log) => {
    const symbol = log.asset_symbol || 'Unknown';
    acc[symbol] = acc[symbol] || { count: 0, pnl: 0, wins: 0 };
    acc[symbol].count += 1;
    acc[symbol].pnl += Number(log.pnl || 0);
    if (log.outcome === 'win') acc[symbol].wins += 1;
    return acc;
  }, {}) || {};

  const fallback = [
    { symbol: 'BTC', count: 14, pnl: 820, wins: 8 },
    { symbol: 'ETH', count: 11, pnl: 350, wins: 6 },
    { symbol: 'TSLA', count: 9, pnl: -160, wins: 4 },
    { symbol: 'AAPL', count: 8, pnl: 270, wins: 5 },
    { symbol: 'NVDA', count: 7, pnl: 490, wins: 5 },
    { symbol: 'SPY', count: 10, pnl: 140, wins: 6 },
  ];

  const rows =
    Object.keys(assets).length > 0
      ? Object.entries(assets)
          .map(([symbol, value]) => ({ symbol, ...value }))
          .sort((a, b) => b.count - a.count)
      : fallback;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-text">{t(locale, '자산 페이지', 'Assets')}</h1>
        <p className="mt-1 text-sm text-muted">{t(locale, '자산별로 연구 로그 성과를 확인하세요.', 'Review performance metrics by asset symbol.')}</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map(({ symbol, count, pnl, wins }) => (
          <Link
            key={symbol}
            href={`/assets/${symbol}`}
            className="block"
          >
            <Card className="h-full border-border bg-panel2 text-center transition hover:border-red">
              <h2 className="font-display text-2xl font-bold uppercase text-text">{symbol}</h2>
              <p className="mt-2 text-sm text-muted">{count} {t(locale, '개 로그', 'logs')}</p>
              <p className="mt-1 text-sm text-muted">{t(locale, '승률', 'Win Rate')}: {count > 0 ? Math.round((wins / count) * 100) : 0}%</p>
              <p className={`tabular mt-2 text-sm font-semibold ${pnl >= 0 ? 'text-text' : 'text-red'}`}>${pnl.toFixed(2)}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
