import AppShell from '@/components/layout/AppShell';
import AbVariantAutoAssign from '@/components/growth/AbVariantAutoAssign';

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <AbVariantAutoAssign />
      {children}
    </AppShell>
  );
}
