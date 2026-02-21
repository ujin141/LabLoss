import { createClient } from '@/lib/supabase/server';
import ProfileForm from '@/components/ProfileForm';
import { constructMetadata } from '@/lib/seo/metadata';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';
import Card from '@/components/ui/Card';
import { buttonClasses } from '@/components/ui/Button';
import ReminderLoopPanel from '@/components/growth/ReminderLoopPanel';

export const metadata = constructMetadata({
  title: 'Settings - LabLoss',
  noIndex: true,
});

export default async function SettingsPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return <div className="text-sm text-muted">{t(locale, '로그인이 필요합니다.', 'Please log in')}</div>;
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-bold text-text">{t(locale, '설정', 'Settings')}</h1>
      
      <Card>
        <h2 className="mb-4 text-lg font-medium text-text">{t(locale, '프로필', 'Profile')}</h2>
        <ProfileForm user={user} profile={profile} />
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-medium text-text">{t(locale, '구독', 'Subscription')}</h2>
        <p className="mb-4 text-sm text-muted">
          {t(locale, '현재 등급', 'Current Tier')}: <span className="font-bold capitalize text-red">{profile?.subscription_tier}</span>
        </p>
        
        {profile?.subscription_tier === 'free' ? (
          <a
            href="/pricing"
            className={buttonClasses('primary')}
          >
            {t(locale, 'LabLoss Pro 업그레이드', 'Upgrade to LabLoss Pro')}
          </a>
        ) : (
          <>
            <form action="/api/billing/portal" method="POST" className="mb-4">
              <button
                type="submit"
                className={buttonClasses('secondary')}
              >
                {t(locale, '구독 관리', 'Manage Subscription')}
              </button>
            </form>
            <div className="rounded-lg border border-red/30 bg-panel2 p-4">
              <h3 className="mb-1 font-semibold text-text">{t(locale, '우선 지원', 'Priority support')}</h3>
              <p className="mb-3 text-sm text-muted">
                {t(locale, 'Pro 구독자 전용 지원 채널입니다. 문의 시 우선 처리됩니다.', 'Dedicated support channel for Pro subscribers. Inquiries are prioritized.')}
              </p>
              <a href="/support" className={buttonClasses('ghost') + ' text-sm'}>
                {t(locale, '지원 문의하기', 'Contact support')}
              </a>
            </div>
          </>
        )}
      </Card>
      <ReminderLoopPanel />
    </div>
  );
}
