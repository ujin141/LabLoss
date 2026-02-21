'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Card from '@/components/ui/Card';
import { buttonClasses } from '@/components/ui/Button';
import LeadCaptureForm from '@/components/marketing/LeadCaptureForm';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

export default function RouteGrowthSection() {
  const locale = useClientLocale();
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) return null;

  const isMarketing = ['/', '/pricing', '/rules', '/blog', '/login'].includes(pathname) || pathname.startsWith('/blog/');
  const isApp = pathname.startsWith('/feed') || pathname.startsWith('/dashboard') || pathname.startsWith('/analytics') || pathname.startsWith('/create');

  return (
    <section className="mt-10">
      <Card className="border-red/30 bg-panel2">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <h3 className="font-display text-xl font-bold text-text">
              {isMarketing
                ? t(locale, '지금 시작하면 7일 내 개선 포인트를 확인합니다.', 'Start now and identify improvement points within 7 days.')
                : t(locale, '다음 행동을 바로 연결해 이탈을 줄이세요.', 'Reduce drop-off by chaining your next action now.')}
            </h3>
            <p className="text-sm text-muted">
              {isMarketing
                ? t(locale, '무료 등록 → 첫 로그 작성 → 패턴 분석까지 즉시 이어집니다.', 'Free signup → first log → pattern analysis in one flow.')
                : t(locale, '기록, 분석, 요금 업그레이드를 끊김 없이 연결합니다.', 'Connect logging, analytics, and upgrade without friction.')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/create" className={buttonClasses('primary')}>
              {t(locale, '로그 작성', 'Create Log')}
            </Link>
            <Link href="/dashboard" className={buttonClasses('secondary')}>
              {t(locale, '대시보드', 'Dashboard')}
            </Link>
            <Link href="/pricing" className={buttonClasses('ghost')}>
              {t(locale, '요금 보기', 'Pricing')}
            </Link>
          </div>
        </div>
        {(isMarketing || isApp) && (
          <div className="mt-4 border-t border-border pt-4">
            <LeadCaptureForm source={`route_${pathname.replace(/\//g, '_') || 'home'}`} />
          </div>
        )}
      </Card>
    </section>
  );
}
