'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { NAV_LINKS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { Menu, X } from 'lucide-react';
import Logo from '@/components/brand/Logo';
import Button, { buttonClasses } from '@/components/ui/Button';
import LocaleToggle from '@/components/LocaleToggle';
import { getLocaleFromCookie, Locale, t } from '@/lib/i18n';

export default function Navbar() {
  const pathname = usePathname();
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [locale, setLocale] = useState<Locale>('ko');

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
    const cookie = document.cookie
      .split('; ')
      .find((item) => item.startsWith('labloss_locale='))
      ?.split('=')[1];
    setLocale(getLocaleFromCookie(cookie));

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-bg/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center">
            <Logo variant="lockup" size={34} colorMode="default" />
          </Link>
          <div className="flex">
            <div className="hidden sm:flex sm:space-x-6">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    pathname === link.href
                      ? 'text-text'
                      : 'text-muted hover:text-text',
                    'inline-flex items-center text-sm font-medium'
                  )}
                >
                  {t(
                    locale,
                    link.key === 'feed'
                      ? '피드'
                      : link.key === 'strategies'
                        ? '전략'
                        : link.key === 'assets'
                          ? '자산'
                          : link.key === 'blog'
                            ? '블로그'
                            : '요금',
                    link.key === 'feed'
                      ? 'Feed'
                      : link.key === 'strategies'
                        ? 'Strategies'
                        : link.key === 'assets'
                          ? 'Assets'
                          : link.key === 'blog'
                            ? 'Blog'
                            : 'Pricing'
                  )}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="hidden sm:flex sm:items-center sm:space-x-2">
            <LocaleToggle />
            {user ? (
              <>
                <Link href="/dashboard" className={buttonClasses('primary')}>
                  {t(locale, '대시보드', 'Dashboard')}
                </Link>
                <Button variant="ghost" onClick={handleSignOut}>
                  {t(locale, '로그아웃', 'Sign Out')}
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" className={buttonClasses('ghost')}>
                  {t(locale, '로그인', 'Sign In')}
                </Link>
                <Link href="/create" className={buttonClasses('primary')}>
                  {t(locale, '지금 시작', 'Join Now')}
                </Link>
              </>
            )}
        </div>
        <div className="-mr-2 flex items-center sm:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex items-center justify-center rounded-md p-2 text-muted hover:text-text"
          >
            <span className="sr-only">{t(locale, '메인 메뉴 열기', 'Open main menu')}</span>
            {isOpen ? (
              <X className="block h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="block h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="border-t border-border bg-panel sm:hidden">
          <div className="space-y-1 px-4 py-3">
            <div className="mb-2">
              <LocaleToggle />
            </div>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  pathname === link.href ? 'text-text' : 'text-muted hover:text-text',
                  'block py-2 text-base font-medium'
                )}
                onClick={() => setIsOpen(false)}
              >
                {t(
                  locale,
                  link.key === 'feed'
                    ? '피드'
                    : link.key === 'strategies'
                      ? '전략'
                      : link.key === 'assets'
                        ? '자산'
                        : link.key === 'blog'
                          ? '블로그'
                          : '요금',
                  link.key === 'feed'
                    ? 'Feed'
                    : link.key === 'strategies'
                      ? 'Strategies'
                      : link.key === 'assets'
                        ? 'Assets'
                        : link.key === 'blog'
                          ? 'Blog'
                          : 'Pricing'
                )}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="block py-2 text-base font-medium text-text"
                  onClick={() => setIsOpen(false)}
                >
                  {t(locale, '대시보드', 'Dashboard')}
                </Link>
                <button onClick={handleSignOut} className="block w-full py-2 text-left text-base font-medium text-muted hover:text-text">
                  {t(locale, '로그아웃', 'Sign Out')}
                </button>
              </>
            ) : (
              <Link href="/login" className="block py-2 text-base font-medium text-text" onClick={() => setIsOpen(false)}>
                {t(locale, '로그인', 'Sign In')}
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
