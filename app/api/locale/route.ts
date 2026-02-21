import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { locale } = await req.json();
  const safeLocale = locale === 'en' ? 'en' : 'ko';

  const res = NextResponse.json({ ok: true, locale: safeLocale });
  res.cookies.set('labloss_locale', safeLocale, {
    path: '/',
    sameSite: 'lax',
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
