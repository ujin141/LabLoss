'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { buttonClasses } from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

export default function StickyCtaBar() {
  const locale = useClientLocale();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[min(92vw,920px)] -translate-x-1/2 rounded-xl border border-red/40 bg-panel2/95 p-3 shadow-2xl backdrop-blur">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-sm text-text">
          {t(locale, '오늘 기록을 시작하면 7일 안에 반복 손실 패턴을 확인할 수 있습니다.', 'Start logging today and identify repeated loss patterns within 7 days.')}
        </p>
        <div className="flex items-center gap-2">
          <Link href="/create" className={buttonClasses('primary')}>
            {t(locale, '지금 시작', 'Start Now')}
          </Link>
          <Link href="/pricing" className={buttonClasses('secondary')}>
            {t(locale, '요금 보기', 'View Pricing')}
          </Link>
        </div>
      </div>
    </div>
  );
}
