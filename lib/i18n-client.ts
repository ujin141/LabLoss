'use client';

import { useEffect, useState } from 'react';
import { getLocaleFromCookie, Locale } from '@/lib/i18n';

export function getClientLocale(): Locale {
  if (typeof document === 'undefined') return 'ko';
  const raw = document.cookie
    .split('; ')
    .find((item) => item.startsWith('labloss_locale='))
    ?.split('=')[1];
  return getLocaleFromCookie(raw);
}

export function useClientLocale() {
  const [locale, setLocale] = useState<Locale>('ko');
  useEffect(() => {
    setLocale(getClientLocale());
  }, []);
  return locale;
}
