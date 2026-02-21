'use client';

import { Languages } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { buttonClasses } from '@/components/ui/Button';
import { getLocaleFromCookie, Locale } from '@/lib/i18n';

function readLocaleFromDocument(): Locale {
  if (typeof document === 'undefined') return 'ko';
  const pair = document.cookie
    .split('; ')
    .find((item) => item.startsWith('labloss_locale='));
  const raw = pair?.split('=')[1];
  return getLocaleFromCookie(raw);
}

export default function LocaleToggle() {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>('ko');

  useEffect(() => {
    setLocale(readLocaleFromDocument());
  }, []);

  const handleToggle = async () => {
    const nextLocale: Locale = locale === 'ko' ? 'en' : 'ko';
    await fetch('/api/locale', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale: nextLocale }),
    });
    setLocale(nextLocale);
    router.refresh();
  };

  return (
    <button type="button" onClick={handleToggle} className={buttonClasses('secondary')}>
      <Languages className="mr-2 h-4 w-4" />
      {locale === 'ko' ? '한국어' : 'English'}
    </button>
  );
}
