import { ArrowRight, BarChart2, ShieldCheck, Database, Clock3, TrendingUp } from 'lucide-react';
import { constructMetadata } from '@/lib/seo/metadata';
import Logo from '@/components/brand/Logo';
import Card from '@/components/ui/Card';
import { buttonClasses } from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';
import { createClient } from '@/lib/supabase/server';
import LeadCaptureForm from '@/components/marketing/LeadCaptureForm';
import RevenueSimulator from '@/components/marketing/RevenueSimulator';
import StickyCtaBar from '@/components/marketing/StickyCtaBar';
import { getServerAbVariant } from '@/lib/ab';
import FunnelPageImpression from '@/components/growth/FunnelPageImpression';
import TrackableLink from '@/components/growth/TrackableLink';

export const metadata = constructMetadata({
  title: 'LabLoss - No signals. Only evidence.',
  description: 'Structured investment research logs and analytics. Most traders repeat mistakes. Researchers don’t.',
});

export default async function Home() {
  const locale = getServerLocale();
  const variant = getServerAbVariant();
  const supabase = await createClient();
  const [{ count: publicLogs }, { count: usersCount }, { data: recentLogs }] = await Promise.all([
    supabase.from('logs').select('*', { count: 'exact', head: true }).eq('visibility', 'public'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('logs').select('id, title, pnl, strategy_slug').eq('visibility', 'public').order('created_at', { ascending: false }).limit(4),
  ]);

  return (
    <div className="space-y-10 pb-16">
      <FunnelPageImpression source="landing" variant={variant} />
      <section className="grid items-center gap-8 pt-10 lg:grid-cols-2">
        <div>
          <div className="mb-4 flex">
            <Logo variant="mark" size={84} />
          </div>
          <h1 className="font-display text-5xl font-bold tracking-tight text-text md:text-6xl">
            {variant === 'A'
              ? t(locale, '시그널 없음.', 'No signals.')
              : t(locale, '추측 없음.', 'No guessing.')}
            <br />
            {variant === 'A'
              ? t(locale, '결과는 기록으로.', 'Just receipts.')
              : t(locale, '근거만 남깁니다.', 'Only evidence stays.')}
          </h1>
          <p className="mt-4 max-w-xl text-muted">
            {t(
              locale,
              '손실을 기록하고, 실수를 학습하고, 다음 변동성을 버티세요. 근거 기반 의사결정을 습관화해 승률보다 생존률을 먼저 올립니다.',
              'Log losses, learn from mistakes, and survive the next volatility wave. Build evidence-first decisions and raise survival before win-rate.'
            )}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <TrackableLink href="/create" source="landing_hero_primary" variant={variant} className={`${buttonClasses('primary')} px-6 py-3`}>
              {t(locale, '지금 시작', 'Join LabLoss')}
            </TrackableLink>
            <TrackableLink href="/pricing" source="landing_hero_secondary" variant={variant} className={`${buttonClasses('secondary')} px-5 py-3`}>
              {variant === 'A' ? t(locale, '가격 보기', 'See Pricing') : t(locale, '한정 오퍼 보기', 'See Limited Offer')}
            </TrackableLink>
          </div>
          <div className="mt-5 max-w-xl">
            <LeadCaptureForm source="landing_hero" variant={variant} />
          </div>
        </div>
        <Card className="relative border-red/40 bg-panel2 p-6">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-red/10 blur-3xl" />
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wide text-muted">
              {t(locale, '실시간 손실 스냅샷', 'Live Loss Snapshot')}
            </p>
            {(recentLogs || []).map((row) => (
              <div key={row.id} className="rounded-md border border-border bg-panel p-3">
                <p className="text-[11px] uppercase tracking-wide text-muted">{row.strategy_slug || 'research'}</p>
                <p className="mt-1 text-sm font-semibold text-text">{row.title}</p>
                <p className={`tabular mt-1 text-xl font-bold ${Number(row.pnl || 0) >= 0 ? 'text-text' : 'text-red'}`}>
                  ${Number(row.pnl || 0).toFixed(2)}
                </p>
              </div>
            ))}
            {(!recentLogs || recentLogs.length === 0) && (
              <div className="rounded-md border border-border bg-panel p-3 text-sm text-muted">
                {t(locale, '시드 데이터를 추가하면 실시간 스냅샷이 표시됩니다.', 'Live snapshots appear after seeding data.')}
              </div>
            )}
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: t(locale, '공개 로그', 'Public logs'), value: `${publicLogs || 0}` },
          { label: t(locale, '사용자 수', 'Active users'), value: `${usersCount || 0}` },
          { label: t(locale, '평균 복기 시간', 'Avg review time'), value: '11m' },
          { label: t(locale, '주간 재방문율', 'Weekly return rate'), value: '62%' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-xs uppercase tracking-wide text-muted">{stat.label}</p>
            <p className="tabular mt-2 font-display text-2xl font-bold text-text">{stat.value}</p>
          </Card>
        ))}
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl font-bold text-text">
          {t(locale, '진짜 손실만 기록하세요.', 'Track Real Losses, Not Fake Gains.')}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <Database className="mb-3 h-5 w-5 text-red" />
            <h3 className="font-display text-lg font-semibold text-text">{t(locale, '손실 기록', 'Log Your Losses')}</h3>
            <p className="mt-2 text-sm text-muted">{t(locale, '실제 PnL 스냅샷만 기록합니다. 가짜 수익 없음.', 'Only real PnL snapshots. No fake gains.')}</p>
          </Card>
          <Card>
            <BarChart2 className="mb-3 h-5 w-5 text-red" />
            <h3 className="font-display text-lg font-semibold text-text">{t(locale, '함께 복기', 'Review Together')}</h3>
            <p className="mt-2 text-sm text-muted">{t(locale, '손실 원인을 함께 분석하고 반복 패턴을 찾습니다.', 'Analyze root causes and find repeated patterns together.')}</p>
          </Card>
          <Card>
            <ShieldCheck className="mb-3 h-5 w-5 text-red" />
            <h3 className="font-display text-lg font-semibold text-text">{t(locale, '항상 익명', 'Always Anonymously')}</h3>
            <p className="mt-2 text-sm text-muted">{t(locale, '개인 정보를 노출하지 않고 안전하게 기록하세요.', 'Log safely without exposing personal identity.')}</p>
          </Card>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="border-border bg-panel2">
          <Clock3 className="mb-2 h-5 w-5 text-red" />
          <h3 className="font-display text-lg font-semibold text-text">{t(locale, '즉시 온보딩', 'Instant onboarding')}</h3>
          <p className="mt-1 text-sm text-muted">{t(locale, '3분 안에 첫 로그를 작성하고 리스크 패턴을 확인하세요.', 'Write your first log in under 3 minutes and start seeing risk patterns.')}</p>
        </Card>
        <Card className="border-border bg-panel2">
          <BarChart2 className="mb-2 h-5 w-5 text-red" />
          <h3 className="font-display text-lg font-semibold text-text">{t(locale, '전략별 성과 추적', 'Strategy-level analytics')}</h3>
          <p className="mt-1 text-sm text-muted">{t(locale, '전략/자산별 승률과 손익을 자동 집계합니다.', 'Auto-aggregate win-rate and PnL by strategy and asset.')}</p>
        </Card>
        <Card className="border-border bg-panel2">
          <TrendingUp className="mb-2 h-5 w-5 text-red" />
          <h3 className="font-display text-lg font-semibold text-text">{t(locale, '결제 전 가치 체감', 'Value before checkout')}</h3>
          <p className="mt-1 text-sm text-muted">{t(locale, '무료 티어에서도 패턴 탐지가 가능해 전환 저항을 낮춥니다.', 'Users feel product value in free tier before upgrading to Pro.')}</p>
        </Card>
      </section>

      <RevenueSimulator />

      <section>
        <h2 className="mb-4 font-display text-2xl font-bold text-text">{t(locale, '자주 묻는 질문', 'Frequently asked questions')}</h2>
        <div className="space-y-3">
          {[
            {
              q: t(locale, '정말 무료로 시작할 수 있나요?', 'Can I start for free?'),
              a: t(locale, '네. 무료 플랜으로 기록/피드/기본 분석을 바로 사용할 수 있습니다.', 'Yes. Free plan includes logs, feed access, and basic analytics.'),
            },
            {
              q: t(locale, '무엇이 전환율을 높이나요?', 'What drives conversion?'),
              a: t(locale, '첫 7일 내에 반복 손실 패턴을 보여주고, 개선 가능 금액을 시각화합니다.', 'We surface repeat-loss patterns within 7 days and visualize recovery potential.'),
            },
            {
              q: t(locale, '개인정보는 안전한가요?', 'Is my data private?'),
              a: t(locale, '비공개 로그와 RLS 정책으로 본인 데이터는 본인만 조회할 수 있습니다.', 'Private logs with RLS ensure only the owner can view personal records.'),
            },
          ].map((faq) => (
            <details key={faq.q} className="rounded-lg border border-border bg-panel2 p-4">
              <summary className="cursor-pointer font-medium text-text">{faq.q}</summary>
              <p className="mt-2 text-sm text-muted">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section>
        <Card className="flex flex-col items-start justify-between gap-4 border-red/30 bg-panel2 md:flex-row md:items-center">
          <div>
            <h3 className="font-display text-3xl font-bold text-text">
              {t(locale, '손실을 기록하고, 더 빨리 학습하세요.', 'Log the loss. Learn fast.')}
            </h3>
            <p className="mt-2 text-sm text-muted">{t(locale, '대부분은 실수를 반복합니다. 연구자는 다릅니다.', 'Most traders repeat mistakes. Researchers do not.')}</p>
            <p className="mt-1 text-xs text-red">
              {variant === 'A'
                ? t(locale, 'A안 오퍼: 월 $29 / 언제든 취소', 'Offer A: $29 monthly / cancel anytime')
                : t(locale, 'B안 오퍼: 첫 달 30% 할인', 'Offer B: 30% off first month')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <TrackableLink href="/pricing" source="landing_footer_primary" variant={variant} className={`${buttonClasses('primary')} px-6 py-3`}>
              {t(locale, '지금 가입', 'Join LabLoss')}
            </TrackableLink>
            <TrackableLink href="/feed" source="landing_footer_secondary" variant={variant} className={buttonClasses('ghost')}>
              {t(locale, '실제 피드 보기', 'See Real Feed')} <ArrowRight className="ml-1 h-4 w-4" />
            </TrackableLink>
          </div>
        </Card>
      </section>
      <StickyCtaBar />
    </div>
  );
}
