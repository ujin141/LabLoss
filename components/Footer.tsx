import { SITE_NAME } from '@/lib/constants';
import Logo from '@/components/brand/Logo';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export default function Footer() {
  const locale = getServerLocale();
  return (
    <footer className="mt-10 border-t border-border bg-panel2">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Logo variant="mark" size={22} />
          <p className="text-sm text-muted">
            &copy; {new Date().getFullYear()} {SITE_NAME} {t(locale, '모든 권리 보유', 'All rights reserved')}
          </p>
        </div>
        <p className="text-xs text-muted">
          {t(locale, '시그널 없이, 근거만.', 'No signals. Only evidence.')}
        </p>
      </div>
    </footer>
  );
}
