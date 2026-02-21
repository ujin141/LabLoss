import { createClient } from '@/lib/supabase/server';
import { constructMetadata } from '@/lib/seo/metadata';
import PageHeader from '@/components/layout/PageHeader';
import Card from '@/components/ui/Card';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';
import Link from 'next/link';
import { pickVariantByMab } from '@/lib/ab';

export const metadata = constructMetadata({
  title: 'Platform Metrics - LabLoss',
  noIndex: true,
});

export default async function AdminMetricsPage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const locale = getServerLocale();
  const supabase = await createClient();
  const period = searchParams.period === '7d' || searchParams.period === '90d' ? searchParams.period : '30d';
  const days = period === '7d' ? 7 : period === '90d' ? 90 : 30;
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * days).toISOString();
  
  const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
  const { count: logCount } = await supabase.from('logs').select('*', { count: 'exact', head: true });
  const { count: publicLogCount } = await supabase.from('logs').select('*', { count: 'exact', head: true }).eq('visibility', 'public');
  
  // Sum views
  const { data: logs } = await supabase.from('logs').select('view_count');
  const totalViews = logs?.reduce((acc, log) => acc + (log.view_count || 0), 0);

  const { data: funnelEvents } = await supabase
    .from('audit_events')
    .select('resource_id, details, created_at')
    .eq('action', 'FUNNEL_EVENT')
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(1000);

  const funnelCounts = (funnelEvents || []).reduce(
    (acc: Record<string, number>, row: any) => {
      const key = row.resource_id || row?.details?.event || 'unknown';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    },
    {}
  );
  const variants = (funnelEvents || []).reduce(
    (acc: Record<string, number>, row: any) => {
      const v = row?.details?.variant || 'A';
      acc[v] = (acc[v] || 0) + 1;
      return acc;
    },
    {}
  );
  const impressions = funnelCounts.page_view || 0;
  const clicks = funnelCounts.cta_click || 0;
  const signups = funnelCounts.signup_complete || 0;
  const checkoutStarts = funnelCounts.checkout_start || 0;
  const checkoutCompletes = funnelCounts.checkout_complete || 0;
  const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(1) : '0.0';
  const checkoutCv = checkoutStarts > 0 ? ((checkoutCompletes / checkoutStarts) * 100).toFixed(1) : '0.0';
  const startsA = (funnelEvents || []).filter((row: any) => row.resource_id === 'checkout_start' && (row?.details?.variant || 'A') === 'A').length;
  const startsB = (funnelEvents || []).filter((row: any) => row.resource_id === 'checkout_start' && (row?.details?.variant || 'A') === 'B').length;
  const completesA = (funnelEvents || []).filter((row: any) => row.resource_id === 'checkout_complete' && (row?.details?.variant || 'A') === 'A').length;
  const completesB = (funnelEvents || []).filter((row: any) => row.resource_id === 'checkout_complete' && (row?.details?.variant || 'A') === 'B').length;
  const mab = pickVariantByMab({ startsA, startsB, completesA, completesB });

  return (
    <div className="space-y-6">
      <PageHeader title={t(locale, '플랫폼 지표', 'Platform Metrics')} subtitle={t(locale, '시스템 전체 집계', 'System-wide aggregates.')} />

      <Card className="flex items-center gap-2 border-border bg-panel2">
        {(['7d', '30d', '90d'] as const).map((p) => (
          <Link
            key={p}
            href={`/admin/metrics?period=${p}`}
            className={`rounded-md px-3 py-1 text-sm ${period === p ? 'bg-red text-text' : 'text-muted hover:text-text'}`}
          >
            {p}
          </Link>
        ))}
        <span className="ml-auto text-xs text-muted">{t(locale, '퍼널 집계 기간', 'Funnel window')}: {period}</span>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card><h2 className="text-xs uppercase tracking-wide text-muted">{t(locale, '총 사용자', 'Total Users')}</h2><p className="tabular mt-2 text-3xl font-bold text-text">{userCount}</p></Card>
        <Card><h2 className="text-xs uppercase tracking-wide text-muted">{t(locale, '총 로그', 'Total Logs')}</h2><p className="tabular mt-2 text-3xl font-bold text-text">{logCount}</p></Card>
        <Card><h2 className="text-xs uppercase tracking-wide text-muted">{t(locale, '공개 로그', 'Public Logs')}</h2><p className="tabular mt-2 text-3xl font-bold text-text">{publicLogCount}</p></Card>
        <Card><h2 className="text-xs uppercase tracking-wide text-muted">{t(locale, '총 조회수', 'Total Views')}</h2><p className="tabular mt-2 text-3xl font-bold text-text">{totalViews}</p></Card>
      </div>

      <Card className="space-y-4 border-red/30 bg-panel2">
        <h2 className="font-display text-xl font-bold text-text">{t(locale, '퍼널 대시보드', 'Funnel Dashboard')}</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          <Card><h3 className="text-xs text-muted">Impressions</h3><p className="tabular text-2xl font-bold text-text">{impressions}</p></Card>
          <Card><h3 className="text-xs text-muted">CTA Clicks</h3><p className="tabular text-2xl font-bold text-text">{clicks}</p></Card>
          <Card><h3 className="text-xs text-muted">Signups</h3><p className="tabular text-2xl font-bold text-text">{signups}</p></Card>
          <Card><h3 className="text-xs text-muted">Checkout Start</h3><p className="tabular text-2xl font-bold text-text">{checkoutStarts}</p></Card>
          <Card><h3 className="text-xs text-muted">Checkout Complete</h3><p className="tabular text-2xl font-bold text-text">{checkoutCompletes}</p></Card>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card><h3 className="text-xs text-muted">CTR</h3><p className="tabular text-2xl font-bold text-text">{ctr}%</p></Card>
          <Card><h3 className="text-xs text-muted">Checkout CVR</h3><p className="tabular text-2xl font-bold text-text">{checkoutCv}%</p></Card>
          <Card><h3 className="text-xs text-muted">A/B Split</h3><p className="tabular text-2xl font-bold text-text">A:{variants.A || 0} / B:{variants.B || 0}</p></Card>
        </div>
        <Card>
          <h3 className="text-xs text-muted">MAB Winner</h3>
          <p className="tabular text-2xl font-bold text-text">
            {mab.variant} ({mab.mode === 'winner_locked' ? 'locked' : 'explore'})
          </p>
          <p className="mt-1 text-xs text-muted">
            A:{(mab.rates.a * 100).toFixed(1)}% / B:{(mab.rates.b * 100).toFixed(1)}%
          </p>
        </Card>
      </Card>
    </div>
  );
}
