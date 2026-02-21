import { createClient } from '@/lib/supabase/server';
import AdminContentEditor from '@/components/AdminContentEditor';
import { constructMetadata } from '@/lib/seo/metadata';
import PageHeader from '@/components/layout/PageHeader';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Content Manager - LabLoss',
  noIndex: true,
});

export default async function AdminContentPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: content } = await supabase.from('site_content').select('*').order('key', { ascending: true });

  return (
    <div className="space-y-6">
      <PageHeader title={t(locale, '콘텐츠 관리', 'Content Manager')} subtitle={t(locale, '홈/규칙/가격 JSON 블록 편집', 'Edit homepage/rules/pricing JSON blocks.')} />
      <AdminContentEditor content={content || []} />
    </div>
  );
}
