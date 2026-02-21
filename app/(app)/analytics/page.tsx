import { createClient } from '@/lib/supabase/server';
import { constructMetadata } from '@/lib/seo/metadata';
import AnalyticsCharts from '@/components/AnalyticsCharts';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { calculateMetrics } from '@/lib/calc/metrics';
import StatCard from '@/components/StatCard';
import { Activity, TrendingUp, DollarSign, TrendingDown } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import Card from '@/components/ui/Card';
import { buttonClasses } from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Analytics - LabLoss',
  noIndex: true,
});

export default async function AnalyticsPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier')
    .eq('id', user.id)
    .single();

  const isPro = profile?.subscription_tier === 'pro' || profile?.subscription_tier === 'admin';

  if (!isPro) {
    return (
      <Card className="relative overflow-hidden py-12 text-center">
        <h1 className="mb-6 font-display text-3xl font-bold text-text">{t(locale, '고급 분석 잠금', 'Advanced Analytics Locked')}</h1>
        <p className="mx-auto mb-8 mt-4 max-w-2xl text-xl text-muted">
          {t(locale, 'LabLoss Pro에서 전략 분해, 손익 곡선, 패턴 분석을 확인할 수 있습니다.', 'Unlock strategy breakdown, equity curve, and pattern analytics in LabLoss Pro.')}
        </p>
        <Link href="/pricing" className={`${buttonClasses('primary')} px-8 py-4 text-lg`}>{t(locale, 'LabLoss Pro 업그레이드', 'Upgrade to LabLoss Pro')}</Link>
        
        <div className="pointer-events-none mt-12 opacity-40 blur-sm">
           <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="h-64 rounded-xl border border-border bg-panel2" />
              <div className="h-64 rounded-xl border border-border bg-panel2" />
           </div>
           <div className="h-96 rounded-xl border border-border bg-panel2" />
        </div>
      </Card>
    );
  }

  const { data: logs } = await supabase
    .from('logs')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true }); // Ordered for charts

  const metrics = calculateMetrics(logs || []);

  return (
    <div className="space-y-8">
      <PageHeader title={t(locale, '성과 분석', 'Performance Analytics')} subtitle={t(locale, 'Pro 리서치 패널', 'Pro research panel')} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title={t(locale, '총 손익', 'Total PnL')}
          value={`$${metrics.totalPnL}`} 
          icon={DollarSign}
          trend={{ value: t(locale, '실현 손익', 'Realized'), isPositive: metrics.totalPnL >= 0 }}
        />
        <StatCard 
          title={t(locale, '손익비', 'Profit Factor')}
          value={metrics.profitFactor} 
          icon={TrendingUp}
          trend={{ value: t(locale, '1.5 이상 권장', '> 1.5 is good'), isPositive: true }}
        />
        <StatCard 
          title={t(locale, '평균 거래', 'Avg Trade')}
          value={`$${metrics.avgPnL}`} 
          icon={TrendingDown}
          trend={{ value: t(locale, '기대값', 'Expectancy'), isPositive: metrics.avgPnL >= 0 }}
        />
        <StatCard 
          title={t(locale, '승률', 'Win Rate')}
          value={`${metrics.winRate}%`} 
          icon={Activity}
          trend={{ value: t(locale, `${metrics.wins}승 - ${metrics.losses}패`, `${metrics.wins}W - ${metrics.losses}L`), isPositive: true }}
        />
      </div>

      <AnalyticsCharts data={logs || []} />

      <Card>
        <h3 className="mb-3 font-display text-lg font-bold text-text">{t(locale, '리스크 히트맵', 'Risk Heatmap')}</h3>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 35 }).map((_, idx) => (
            <div
              key={idx}
              className="h-8 rounded-md border border-border"
              style={{ background: `rgba(255,46,46,${(idx % 7) * 0.08 + 0.08})` }}
            />
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 font-display text-lg font-bold text-text">{t(locale, '최근 로그', 'Recent Logs')}</h3>
        <ul className="divide-y divide-border">
          {logs?.slice(-5).reverse().map((log) => (
            <li key={log.id} className="flex items-center justify-between py-4">
               <div>
                 <p className="text-sm font-medium text-text">{log.title}</p>
                 <p className="text-xs text-muted">{new Date(log.created_at).toLocaleDateString()}</p>
               </div>
               <div className={`tabular text-sm font-bold ${log.pnl < 0 ? 'text-red' : 'text-text'}`}>
                 {log.pnl ? `$${log.pnl}` : '-'}
               </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
