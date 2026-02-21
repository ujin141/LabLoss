import { createClient } from '@/lib/supabase/server';
import AdminUsersTable from '@/components/AdminUsersTable';
import { constructMetadata } from '@/lib/seo/metadata';
import PageHeader from '@/components/layout/PageHeader';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Manage Users - LabLoss',
  noIndex: true,
});

export default async function AdminUsersPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  
  // RLS allows admins to view profiles
  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, '사용자 관리', 'Manage Users')}
        subtitle={t(locale, '권한, 구독, 제재 관리', 'Manage roles, subscriptions, and restrictions')}
      />
      <AdminUsersTable users={users || []} />
    </div>
  );
}
