import { createClient } from '@/lib/supabase/server';
import LogCard from '@/components/LogCard';
import { constructMetadata } from '@/lib/seo/metadata';
import Card from '@/components/ui/Card';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export async function generateMetadata({ params }: { params: { asset: string } }) {
  const asset = params.asset.toUpperCase();
  return constructMetadata({
    title: `${asset} Research - LabLoss`,
    description: `Investment research logs and analysis for ${asset}.`,
  });
}

export default async function AssetPage({ params }: { params: { asset: string } }) {
  const locale = getServerLocale();
  const supabase = await createClient();
  const asset = params.asset.toUpperCase();
  
  const { data: logs } = await supabase
    .from('logs')
    .select('*, profiles(username, avatar_url)')
    .eq('visibility', 'public')
    .ilike('asset_symbol', asset)
    .order('created_at', { ascending: false });

  const displayLogs =
    logs && logs.length > 0
      ? logs
      : Array.from({ length: 6 }).map((_, idx) => ({
          id: `demo-${asset}-${idx + 1}`,
          title: `[DEMO] ${asset} risk review #${idx + 1}`,
          thesis:
            'Evidence-led entry setup with strict invalidation and session context. Position sizing follows fixed risk allocation.',
          lessons:
            'Execution improved by avoiding impulsive entries and preserving stop discipline. Next iteration prioritizes trigger quality.',
          asset_symbol: asset,
          strategy_slug: idx % 2 === 0 ? 'swing-trading' : 'mean-reversion',
          visibility: 'public',
          outcome: idx % 3 === 0 ? 'loss' : 'win',
          pnl: idx % 3 === 0 ? -140 - idx * 12 : 180 + idx * 25,
          created_at: new Date(Date.now() - idx * 1000 * 60 * 60 * 9).toISOString(),
          view_count: 25 + idx * 6,
          profiles: {
            username: 'demo_researcher',
            avatar_url: null,
          },
        }));

  const wins = displayLogs.filter((item) => item.outcome === 'win').length;
  const net = displayLogs.reduce((acc, item) => acc + Number(item.pnl || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold uppercase text-text">{asset}</h1>
        <p className="mt-1 text-sm text-muted">{displayLogs.length} {t(locale, '개 로그', 'logs')}</p>
        {(!logs || logs.length === 0) && (
          <p className="mt-1 text-xs text-muted">
            {t(locale, '실데이터가 없어 모의 로그를 표시 중입니다.', 'Showing demo logs because there is no live public data yet.')}
          </p>
        )}
      </div>
      <Card className="border-border bg-panel2">
        <p className="text-sm text-muted">{t(locale, '승률', 'Win Rate')}: {Math.round((wins / displayLogs.length) * 100)}%</p>
        <p className={`tabular mt-1 text-sm font-semibold ${net >= 0 ? 'text-text' : 'text-red'}`}>
          {t(locale, '순손익', 'Net PnL')}: ${net.toFixed(2)}
        </p>
      </Card>

      <div className="grid gap-6">
        {displayLogs.map((log) => (
          <LogCard key={log.id} log={log} />
        ))}
      </div>
    </div>
  );
}
