import { createClient } from '@/lib/supabase/server';
import AdminReportsTable from '@/components/AdminReportsTable';
import { constructMetadata } from '@/lib/seo/metadata';
import PageHeader from '@/components/layout/PageHeader';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Manage Reports - LabLoss',
  noIndex: true,
});

export default async function AdminReportsPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  
  const { data: reports } = await supabase
    .from('reports')
    .select('*, profiles(username)')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, '신고 관리', 'Manage Reports')}
        subtitle={t(locale, '악성/품질 신고 처리', 'Handle abuse and quality reports')}
      />
      <AdminReportsTable reports={reports || []} />
    </div>
  );
}
