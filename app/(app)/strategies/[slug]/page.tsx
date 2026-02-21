import { createClient } from '@/lib/supabase/server';
import LogCard from '@/components/LogCard';
import { constructMetadata } from '@/lib/seo/metadata';
import Card from '@/components/ui/Card';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  return constructMetadata({
    title: `${params.slug.replace(/-/g, ' ')} Strategy - LabLoss`,
    description: `Public trading logs and research for ${params.slug.replace(/-/g, ' ')}.`,
  });
}

export default async function StrategyPage({ params }: { params: { slug: string } }) {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from('profiles').select('subscription_tier').eq('id', user.id).single()
    : { data: null };
  const isPro = profile?.subscription_tier === 'pro' || profile?.subscription_tier === 'admin';

  const { data: logs } = await supabase
    .from('logs')
    .select('*, profiles(username, avatar_url)')
    .eq('visibility', 'public')
    .eq('strategy_slug', params.slug)
    .order('created_at', { ascending: false });

  let backtestLogs: typeof logs = [];
  if (isPro && user) {
    const { data: backtest } = await supabase
      .from('logs')
      .select('*, profiles(username, avatar_url)')
      .eq('user_id', user.id)
      .eq('strategy_slug', params.slug)
      .eq('log_type', 'backtest')
      .order('created_at', { ascending: false });
    backtestLogs = backtest ?? [];
  }

  const displayLogs =
    logs && logs.length > 0
      ? logs
      : Array.from({ length: 6 }).map((_, idx) => ({
          id: `demo-${params.slug}-${idx + 1}`,
          title: `[DEMO] ${params.slug.replace(/-/g, ' ')} research #${idx + 1}`,
          thesis:
            'Demo research thesis generated for empty-state UX. It keeps the page functional while live data is not ready.',
          lessons:
            'Demo lessons generated for strategy detail. Focus on risk constraints, trigger quality, and repetition reduction.',
          asset_symbol: idx % 2 === 0 ? 'BTC' : 'SPY',
          strategy_slug: params.slug,
          visibility: 'public',
          outcome: idx % 3 === 0 ? 'loss' : 'win',
          pnl: idx % 3 === 0 ? -120 - idx * 15 : 150 + idx * 22,
          created_at: new Date(Date.now() - idx * 1000 * 60 * 60 * 8).toISOString(),
          view_count: 20 + idx * 5,
          profiles: {
            username: 'demo_researcher',
            avatar_url: null,
          },
        }));

  const title = params.slug.replace(/-/g, ' ');
  const wins = displayLogs.filter((item) => item.outcome === 'win').length;
  const net = displayLogs.reduce((acc, item) => acc + Number(item.pnl || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold capitalize text-text">{title}</h1>
        <p className="mt-1 text-sm text-muted">
          {displayLogs.length} {t(locale, '개 로그', 'logs')} / {t(locale, '승률', 'win rate')} {Math.round((wins / displayLogs.length) * 100)}%
        </p>
        {(!logs || logs.length === 0) && (
          <p className="mt-1 text-xs text-muted">
            {t(locale, '실데이터가 없어 모의 전략 로그를 표시 중입니다.', 'Showing demo strategy logs because live data is not available.')}
          </p>
        )}
      </div>
      <Card className="border-border bg-panel2">
        <p className={`tabular text-sm font-semibold ${net >= 0 ? 'text-text' : 'text-red'}`}>
          {t(locale, '전략 순손익', 'Strategy Net PnL')}: ${net.toFixed(2)}
        </p>
      </Card>

      {isPro && backtestLogs.length > 0 && (
        <div>
          <h2 className="mb-3 font-display text-xl font-bold text-text">
            {t(locale, '전략 백테스트 로그', 'Strategy backtesting logs')}
          </h2>
          <p className="mb-4 text-sm text-muted">
            {t(locale, '이 전략에 연결된 백테스트 기록입니다. (Pro)', 'Backtest logs linked to this strategy. (Pro)')}
          </p>
          <div className="grid gap-4">
            {backtestLogs.map((log) => (
              <LogCard key={log.id} log={log} />
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-6">
        <h2 className="font-display text-xl font-bold text-text">{t(locale, '공개 로그', 'Public logs')}</h2>
        {displayLogs.map((log) => (
          <LogCard key={log.id} log={log} />
        ))}
      </div>
    </div>
  );
}
