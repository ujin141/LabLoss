import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { constructMetadata } from '@/lib/seo/metadata';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';
import Card from '@/components/ui/Card';
import { Headphones, Mail } from 'lucide-react';

export const metadata = constructMetadata({
  title: 'Support - LabLoss',
  noIndex: true,
});

const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@labloss.com';

export default async function SupportPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase.from('profiles').select('subscription_tier').eq('id', user.id).single();
  const isPro = profile?.subscription_tier === 'pro' || profile?.subscription_tier === 'admin';

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-text">{t(locale, '지원', 'Support')}</h1>
        <p className="mt-2 text-muted">{t(locale, '문의나 버그 제보는 아래 채널을 이용해 주세요.', 'Use the channels below for inquiries or bug reports.')}</p>
      </div>

      {isPro && (
        <Card className="border-red/40 bg-panel2">
          <div className="flex items-center gap-3">
            <Headphones className="h-8 w-8 text-red" />
            <div>
              <h2 className="font-display text-lg font-bold text-text">{t(locale, '우선 지원 (Pro)', 'Priority support (Pro)')}</h2>
              <p className="text-sm text-muted">
                {t(locale, 'Pro 구독자 문의는 별도 큐에서 우선 처리됩니다.', 'Pro subscriber inquiries are processed first in a dedicated queue.')}
              </p>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex items-start gap-3">
          <Mail className="h-6 w-6 shrink-0 text-red" />
          <div>
            <h2 className="font-display text-lg font-bold text-text">{t(locale, '이메일 문의', 'Email support')}</h2>
            <p className="mt-1 text-sm text-muted">
              {t(locale, '기능 제안, 버그 제보, 결제/계정 문의를 이메일로 보내 주세요.', 'Send feature requests, bug reports, and billing/account questions by email.')}
            </p>
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('LabLoss support')}`}
              className="mt-3 inline-block font-medium text-red hover:underline"
            >
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </Card>
    </div>
  );
}
