import { createClient } from '@/lib/supabase/server';
import LogCard from '@/components/LogCard';
import { constructMetadata } from '@/lib/seo/metadata';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Search - LabLoss',
  noIndex: true,
});

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const locale = getServerLocale();
  const query = searchParams.q;
  const supabase = await createClient();

  let logs = [];

  if (query) {
    const { data } = await supabase
      .from('logs')
      .select('*, profiles(username, avatar_url)')
      .eq('visibility', 'public')
      .or(`title.ilike.%${query}%,thesis.ilike.%${query}%`)
      .order('created_at', { ascending: false })
      .limit(20);
    logs = data || [];
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-text">{t(locale, '검색 결과', 'Search Results')}</h1>

      <Card className="border-border bg-panel2">
        <form className="flex gap-2">
          <Input
          name="q"
          defaultValue={query}
          placeholder={t(locale, '로그 검색...', 'Search logs...')}
          className="flex-1"
        />
          <Button type="submit">{t(locale, '검색', 'Search')}</Button>
        </form>
      </Card>

      {query ? (
        <div className="grid gap-6">
          {logs.length > 0 ? (
            logs.map((log) => (
              <LogCard key={log.id} log={log} />
            ))
          ) : (
            <Card className="text-sm text-muted">{t(locale, `"${query}" 검색 결과가 없습니다.`, `No results found for "${query}".`)}</Card>
          )}
        </div>
      ) : (
        <Card className="text-sm text-muted">{t(locale, '키워드를 입력해 공개 로그를 검색하세요.', 'Enter a keyword to search public logs.')}</Card>
      )}
    </div>
  );
}
