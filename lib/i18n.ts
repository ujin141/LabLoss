export type Locale = 'ko' | 'en';

export function t(locale: Locale, ko: string, en: string) {
  return locale === 'ko' ? ko : en;
}

export function getLocaleFromCookie(raw?: string): Locale {
  return raw === 'en' ? 'en' : 'ko';
}
