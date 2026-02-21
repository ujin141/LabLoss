import { createClient } from '@/lib/supabase/server';
import AdminLogsTable from '@/components/AdminLogsTable';
import { constructMetadata } from '@/lib/seo/metadata';
import PageHeader from '@/components/layout/PageHeader';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Manage Logs - LabLoss',
  noIndex: true,
});

export default async function AdminLogsPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  
  const { data: logs } = await supabase
    .from('logs')
    .select('*, profiles(username)')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, '로그 관리', 'Manage Logs')}
        subtitle={t(locale, '공개 여부 및 정리 작업', 'Control visibility and moderation actions')}
      />
      <AdminLogsTable logs={logs || []} />
    </div>
  );
}
