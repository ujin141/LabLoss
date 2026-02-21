import { constructMetadata } from '@/lib/seo/metadata';
import Card from '@/components/ui/Card';
import Logo from '@/components/brand/Logo';

export const metadata = constructMetadata({
  title: 'Rules - LabLoss',
  description: 'The LabLoss philosophy. No signals. Only evidence.',
});

export default function RulesPage() {
  return (
    <div className="space-y-6 py-8">
      <div className="flex items-center gap-3">
        <Logo variant="mark" size={36} />
        <h1 className="font-display text-4xl font-bold text-text">Stick to the Rules. Survive the Red.</h1>
      </div>
      <Card className="border-red/30 bg-panel2">
        <div className="space-y-4">
          {[
            {
              t: 'No Signals',
              d: 'No buy/sell calls. Post your thesis and evidence only.',
            },
            {
              t: 'No Promo',
              d: 'No recruitment or referral-style content.',
            },
            {
              t: 'No Personal Info',
              d: 'Protect privacy. No account IDs, no doxxing.',
            },
            {
              t: 'Learn From Losses',
              d: 'Loss logs and recovery attempts are the core of this platform.',
            },
          ].map((r) => (
            <div key={r.t} className="rounded-lg border border-border bg-panel p-4">
              <h2 className="font-display text-lg font-semibold text-text">{r.t}</h2>
              <p className="mt-1 text-sm text-muted">{r.d}</p>
            </div>
          ))}
        </div>
      </Card>
      <p className="text-xs text-muted">LabLoss is structured investment research. Not financial advice.</p>
    </div>
  );
}
