import { constructMetadata } from '@/lib/seo/metadata';
import { Check } from 'lucide-react';
import Card from '@/components/ui/Card';
import { buttonClasses } from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';
import { getServerAbVariant } from '@/lib/ab';
import FunnelPageImpression from '@/components/growth/FunnelPageImpression';
import TrackableLink from '@/components/growth/TrackableLink';

export const metadata = constructMetadata({
  title: 'Pricing - LabLoss',
  description: 'Invest in your process. Upgrade to LabLoss Pro.',
});

const features = [
  'Unlimited public logs',
  'Basic analytics',
  'Community access',
];

const proFeatures = [
  'Everything in Free',
  'Unlimited private logs',
  'Advanced performance analytics',
  'Strategy backtesting logs',
  'Priority support',
  'Asset correlation metrics',
];

export default function PricingPage() {
  const locale = getServerLocale();
  const variant = getServerAbVariant();
  return (
    <div className="space-y-8 py-8">
      <FunnelPageImpression source="pricing" variant={variant} />
      <div>
        <h1 className="font-display text-4xl font-bold text-text">{t(locale, '요금제', 'Pricing')}</h1>
        <p className="mt-2 text-muted">{t(locale, '시그널 없이, 근거만.', 'No signals. Only evidence.')}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="font-display text-2xl font-bold text-text">{t(locale, '무료', 'Free')}</h2>
          <p className="mt-1 text-sm text-muted">{t(locale, '입문 연구자를 위한 플랜', 'For beginner researchers.')}</p>
          <p className="tabular mt-6 text-4xl font-bold text-text">$0<span className="text-base text-muted">/mo</span></p>
          <TrackableLink href="/login" source="pricing_free_get_started" variant={variant} className={`${buttonClasses('secondary')} mt-6 w-full`}>
            {t(locale, '바로 시작', 'Get Started')}
          </TrackableLink>
          <ul className="mt-6 space-y-3 text-sm text-muted">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-red" />
                {feature}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="border-red/40 bg-panel2">
          <h2 className="font-display text-2xl font-bold text-text">LabLoss Pro</h2>
          <p className="mt-1 text-sm text-muted">{t(locale, '실전 성과를 만드는 트레이더용', 'For serious traders building a track record.')}</p>
          <p className="tabular mt-6 text-4xl font-bold text-text">
            {variant === 'A' ? '$29' : '$20'}<span className="text-base text-muted">/mo</span>
          </p>
          <form action="/api/billing/checkout" method="POST" className="mt-6">
            <input type="hidden" name="priceId" value={process.env.STRIPE_PRICE_ID_PRO_MONTHLY} />
            <input type="hidden" name="abVariant" value={variant} />
            <button type="submit" className={`${buttonClasses('primary')} w-full`}>
              {t(locale, 'LabLoss Pro 업그레이드', 'Upgrade to LabLoss Pro')}
            </button>
          </form>
          <ul className="mt-6 space-y-3 text-sm text-muted">
            {proFeatures.map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-red" />
                {feature}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="border-border bg-panel2">
        <div className="flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h3 className="font-display text-xl font-bold text-text">{t(locale, '전환 보장 설계', 'Conversion-ready offer')}</h3>
            <p className="text-sm text-muted">
              {t(locale, '7일 안에 패턴 분석 가치를 체감하지 못하면 무료 플랜으로 즉시 다운그레이드 가능합니다.', 'If value is not clear within 7 days, you can downgrade instantly to Free.')}
            </p>
          </div>
          <TrackableLink href="/login" source="pricing_bottom_trial" variant={variant} className={buttonClasses('primary')}>
            {t(locale, '무료로 체험하기', 'Start Free Trial')}
          </TrackableLink>
        </div>
      </Card>
    </div>
  );
}
