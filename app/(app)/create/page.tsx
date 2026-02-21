import LogForm from '@/components/LogForm';
import { constructMetadata } from '@/lib/seo/metadata';
import PageHeader from '@/components/layout/PageHeader';
import Card from '@/components/ui/Card';
import SidebarPanel from '@/components/layout/SidebarPanel';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'New Log - LabLoss',
  description: 'Create a new research log.',
});

export default function CreateLogPage() {
  const locale = getServerLocale();
  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, '로그 작성', 'Create Log')}
        subtitle={t(locale, '시장이 답을 쓰기 전에, 먼저 근거를 기록하세요.', 'Write your evidence before the market writes your outcome.')}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <Card className="border-red/30 bg-panel2">
            <LogForm />
          </Card>
        </section>
        <aside className="space-y-4 lg:col-span-4">
          <SidebarPanel title={t(locale, '품질 체크리스트', 'Log quality checklist')}>
            <ul className="list-disc space-y-2 pl-4">
              <li>{t(locale, '무효화 조건과 리스크 단위가 명확한가', 'Is invalidation and risk unit clearly defined?')}</li>
              <li>{t(locale, '근거에 구조 + 트리거가 포함되는가', 'Does your evidence include structure + trigger?')}</li>
              <li>{t(locale, '복기 내용이 다음 행동으로 이어지는가', 'Are lessons actionable for the next trade?')}</li>
              <li>{t(locale, '시그널 문구 없이 리서치 중심인가', 'No signal wording, research-focused only')}</li>
            </ul>
          </SidebarPanel>
        </aside>
      </div>
    </div>
  );
}
