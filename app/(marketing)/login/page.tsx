import { constructMetadata } from '@/lib/seo/metadata';
import AuthPanel from '@/components/auth/AuthPanel';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Login - LabLoss',
  description: 'Sign in or create your LabLoss account.',
  noIndex: true,
});

export default function LoginPage() {
  const locale = getServerLocale();

  return (
    <div className="mx-auto max-w-md space-y-4 py-10">
      <div>
        <h1 className="font-display text-3xl font-bold text-text">{t(locale, '계정 시작', 'Access your account')}</h1>
        <p className="mt-1 text-sm text-muted">
          {t(locale, '리서치 로그와 분석을 계속하려면 로그인하세요.', 'Sign in to continue your research logs and analytics.')}
        </p>
      </div>
      <AuthPanel />
    </div>
  );
}
