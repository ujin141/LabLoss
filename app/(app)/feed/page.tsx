import { createClient } from '@/lib/supabase/server';
import LogCard from '@/components/LogCard';
import { constructMetadata } from '@/lib/seo/metadata';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import SidebarPanel from '@/components/layout/SidebarPanel';
import PageHeader from '@/components/layout/PageHeader';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Public Feed - LabLoss',
  description: 'Recent public research logs from the LabLoss community.',
});

export const revalidate = 60; // ISR

export default async function FeedPage({
  searchParams,
}: {
  searchParams: { q?: string; sort?: string; asset?: string };
}) {
  const locale = getServerLocale();
  const supabase = await createClient();
  const q = searchParams.q?.trim() || '';
  const sort = searchParams.sort || 'latest';
  const asset = searchParams.asset || 'all';

  let query = supabase.from('logs').select('*, profiles(username, avatar_url)').eq('visibility', 'public');

  if (q) {
    query = query.or(`title.ilike.%${q}%,thesis.ilike.%${q}%`);
  }
  if (asset !== 'all') {
    query = query.eq('asset_symbol', asset.toUpperCase());
  }

  if (sort === 'views') {
    query = query.order('view_count', { ascending: false });
  } else if (sort === 'pnl') {
    query = query.order('pnl', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const { data: logs } = await query.limit(24);
  const { data: assetRows } = await supabase.from('logs').select('asset_symbol').eq('visibility', 'public').limit(200);
  const assetOptions = Array.from(new Set((assetRows || []).map((row) => (row.asset_symbol || '').toUpperCase()).filter(Boolean))).sort();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(locale, '피드', 'Feed')}
        subtitle={t(locale, '실제 손실, 실제 복기.', 'Real losses. Real post-mortems.')}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-8">
          <form className="contents">
            <Card className="grid grid-cols-1 gap-3 border-red/20 bg-panel2 md:grid-cols-3">
              <Input name="q" defaultValue={q} placeholder={t(locale, '제목/가설 검색', 'Search thesis/title')} />
              <Select name="sort" defaultValue={sort}>
              <option value="latest">{t(locale, '최신순', 'Latest')}</option>
              <option value="views">{t(locale, '조회순', 'Most viewed')}</option>
              <option value="pnl">{t(locale, 'PnL 높은순', 'PnL high to low')}</option>
              </Select>
              <Select name="asset" defaultValue={asset}>
              <option value="all">{t(locale, '전체 자산', 'All assets')}</option>
                {assetOptions.map((symbol) => (
                  <option key={symbol} value={symbol}>
                    {symbol}
                  </option>
                ))}
              </Select>
              <button type="submit" className="hidden" />
            </Card>
          </form>

          <div className="grid grid-cols-1 gap-4">
            {logs?.map((log) => (
              <LogCard key={log.id} log={log} />
            ))}
            {(!logs || logs.length === 0) && (
              <Card className="py-12 text-center text-muted">
                {t(locale, '공개 로그가 없습니다. 첫 기록을 남겨보세요.', 'No public logs found. Publish the first one.')}
              </Card>
            )}
          </div>
        </section>

        <aside className="space-y-4 lg:col-span-4">
          <SidebarPanel title={t(locale, '채팅', 'Chatroom')}>
            <div className="space-y-2">
              <div className="rounded-md border border-border bg-panel px-3 py-2 text-xs text-muted">{t(locale, '내부자 추종 실수, 과노출', 'insider miss, over exposed')}</div>
              <div className="rounded-md border border-border bg-panel px-3 py-2 text-xs text-muted">{t(locale, 'NY 오픈 헤지 타이밍 지연', 'hedged too late at NY open')}</div>
              <div className="rounded-md border border-border bg-panel px-3 py-2 text-xs text-muted">{t(locale, '손절 폭 확대, 리스크 붕괴', 'stop widened, risk broken')}</div>
            </div>
          </SidebarPanel>
          <SidebarPanel title={t(locale, '상위 필터', 'Top Filters')}>
            <div className="space-y-2">
              <p className="rounded-md border border-border bg-panel px-3 py-2 text-xs">{t(locale, '손절 없음 (23)', 'No stop-loss (23)')}</p>
              <p className="rounded-md border border-border bg-panel px-3 py-2 text-xs">{t(locale, '과도한 레버리지 (17)', 'Over leverage (17)')}</p>
              <p className="rounded-md border border-border bg-panel px-3 py-2 text-xs">{t(locale, '복수 진입 (14)', 'Revenge entry (14)')}</p>
            </div>
          </SidebarPanel>
          <SidebarPanel title={t(locale, '리스크 미리보기', 'Risk Preview')}>
            <p className="tabular text-red">{t(locale, '주간 최대 낙폭 -$2,450.00 USD', '-$2,450.00 USD weekly max drawdown')}</p>
            <p className="tabular">{t(locale, '공통 오류 군집: 장전 충동 진입', 'Common error cluster: pre-open impulse entries')}</p>
          </SidebarPanel>
        </aside>
      </div>
    </div>
  );
}
