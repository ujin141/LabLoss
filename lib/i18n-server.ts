import { cookies } from 'next/headers';
import { getLocaleFromCookie, Locale } from '@/lib/i18n';

export function getServerLocale(): Locale {
  const value = cookies().get('labloss_locale')?.value;
  return getLocaleFromCookie(value);
}
