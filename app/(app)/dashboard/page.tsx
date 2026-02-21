import { createClient } from '@/lib/supabase/server';
import LogCard from '@/components/LogCard';
import StatCard from '@/components/StatCard';
import { constructMetadata } from '@/lib/seo/metadata';
import Link from 'next/link';
import { Plus, TrendingUp, TrendingDown, Activity, DollarSign } from 'lucide-react';
import { calculateMetrics } from '@/lib/calc/metrics';
import { redirect } from 'next/navigation';
import { buttonClasses } from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import PageHeader from '@/components/layout/PageHeader';
import AnalyticsCharts from '@/components/AnalyticsCharts';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';
import ReminderLoopPanel from '@/components/growth/ReminderLoopPanel';

export const metadata = constructMetadata({
  title: 'Dashboard - LabLoss',
  noIndex: true,
});

export default async function DashboardPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: logs } = await supabase
    .from('logs')
    .select('*, profiles(username, avatar_url)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  const metrics = calculateMetrics(logs || []);
  const strategyMap = (logs || []).reduce((acc: Record<string, { count: number; pnl: number }>, item: any) => {
    const key = item.strategy_slug || 'unknown';
    acc[key] = acc[key] || { count: 0, pnl: 0 };
    acc[key].count += 1;
    acc[key].pnl += Number(item.pnl || 0);
    return acc;
  }, {});
  const strategyRows = Object.entries(strategyMap).sort((a, b) => b[1].count - a[1].count).slice(0, 6);

  return (
    <div className="space-y-8">
      <PageHeader
        title={t(locale, '대시보드', 'Dashboard')}
        subtitle={t(locale, '리서치 터미널 요약', 'Research terminal overview')}
        cta={
          <Link href="/create" className={buttonClasses('primary')}>
            <Plus className="mr-2 h-4 w-4" /> {t(locale, '새 로그', 'New Log')}
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title={t(locale, '총 로그', 'Total Logs')}
          
          value={metrics.totalLogs} 
          icon={Activity} 
        />
        <StatCard 
          title={t(locale, '승률', 'Win Rate')}
          value={`${metrics.winRate}%`} 
          icon={TrendingUp}
          trend={{ value: t(locale, `${metrics.wins}승 / ${metrics.losses}패`, `${metrics.wins}W / ${metrics.losses}L`), isPositive: true }} 
        />
        <StatCard 
          title={t(locale, '손익비', 'Profit Factor')}
          value={metrics.profitFactor} 
          icon={DollarSign}
          trend={{ value: t(locale, '총손익 비율', 'Gross P/L Ratio'), isPositive: true }} 
        />
        <StatCard 
          title={t(locale, '순손익', 'Net PnL')}
          value={`$${metrics.totalPnL}`} 
          icon={TrendingDown}
          trend={{ value: t(locale, '실현 손익 합계', 'Total realized'), isPositive: metrics.totalPnL >= 0 }} 
        />
      </div>

      <AnalyticsCharts data={logs || []} />
      <ReminderLoopPanel />

      <Card>
        <h2 className="mb-4 font-display text-xl font-bold text-text">{t(locale, '전략 분석', 'Strategy Breakdown')}</h2>
        <div className="overflow-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted">
                <th className="pb-2 font-medium">{t(locale, '전략', 'Strategy')}</th>
                <th className="pb-2 font-medium">{t(locale, '로그 수', 'Logs')}</th>
                <th className="pb-2 font-medium">{t(locale, '순손익', 'Net PnL')}</th>
              </tr>
            </thead>
            <tbody>
              {strategyRows.map(([strategy, val]) => (
                <tr key={strategy} className="border-b border-border/60 text-text">
                  <td className="py-2 capitalize">{strategy.replace('-', ' ')}</td>
                  <td className="tabular py-2">{val.count}</td>
                  <td className={`tabular py-2 ${val.pnl < 0 ? 'text-red' : 'text-text'}`}>${val.pnl.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div>
        <h2 className="mb-4 font-display text-xl font-bold text-text">{t(locale, '최근 기록', 'Recent Research')}</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {logs?.map((log) => (
            <LogCard key={log.id} log={log} />
          ))}
          {(!logs || logs.length === 0) && (
            <Card className="col-span-full py-12 text-center">
                <p className="mb-4 text-muted">{t(locale, '아직 로그가 없습니다. 첫 기록을 시작하세요.', 'No logs yet. Start your first entry.')}</p>
                <Link href="/create" className="font-medium text-red hover:opacity-90">
                  {t(locale, '첫 로그 작성하기', 'Create your first log')} &rarr;
                </Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
