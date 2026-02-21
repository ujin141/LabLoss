import { createClient } from '@/lib/supabase/server';
import AdminSeoTable from '@/components/AdminSeoTable';
import { constructMetadata } from '@/lib/seo/metadata';
import PageHeader from '@/components/layout/PageHeader';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'SEO Dashboard - LabLoss',
  noIndex: true,
});

export default async function AdminSeoPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: pages } = await supabase
    .from('seo_pages')
    .select('*')
    .order('last_mod', { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader title={t(locale, 'SEO 콘솔', 'SEO Console')} subtitle={t(locale, '인덱스 범위와 재빌드 제어', 'Index coverage and rebuild controls.')} />
      <AdminSeoTable pages={pages || []} />
    </div>
  );
}
