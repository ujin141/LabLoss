import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { constructMetadata } from '@/lib/seo/metadata';
import Comments from '@/components/Comments';
import { format } from 'date-fns';
import { Lock, User } from 'lucide-react';
import Card from '@/components/ui/Card';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

interface LogPageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: LogPageProps) {
  const supabase = await createClient();
  const { data: log } = await supabase.from('logs').select('title, thesis').eq('id', params.id).single();

  if (!log) {
    return constructMetadata({ title: 'Log Not Found' });
  }

  return constructMetadata({
    title: log.title,
    description: log.thesis?.substring(0, 160),
    path: `/log/${params.id}`,
  });
}

export default async function LogPage({ params }: LogPageProps) {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const isDemo = params.id.startsWith('demo-');

  if (isDemo) {
    const demoLog = {
      id: params.id,
      user_id: user?.id ?? null,
      title: `[DEMO] ${params.id.replace(/^demo-/, '').replace(/-/g, ' ')} log detail`,
      asset_symbol: 'BTC',
      strategy_slug: 'swing-trading',
      outcome: 'win',
      pnl: 240,
      visibility: 'public',
      thesis:
        'This is a demo log detail used when live data is unavailable. It keeps routing and UX intact without returning 404.',
      lessons:
        'Keep fixed risk. Avoid stop widening. Validate trigger quality. Review repeated mistakes weekly.',
      link: 'https://www.tradingview.com/',
      created_at: new Date().toISOString(),
      profiles: {
        username: 'demo_researcher',
        avatar_url: null,
      },
    };

    return (
      <div className="space-y-6">
        <Card className="overflow-hidden border-border bg-panel2">
          <div className="flex items-start justify-between px-4 py-5 sm:px-6">
            <div>
              <h1 className="font-display text-2xl font-bold leading-7 text-text sm:text-3xl sm:truncate">{demoLog.title}</h1>
              <div className="mt-1 flex flex-col sm:flex-row sm:flex-wrap sm:mt-0 sm:space-x-6">
                <div className="mt-2 flex items-center text-sm text-muted">
                  <User className="mr-1.5 h-5 w-5 flex-shrink-0 text-muted" />
                  {demoLog.profiles.username}
                </div>
                <div className="mt-2 flex items-center text-sm text-muted">
                  {t(locale, '작성일', 'Posted')}: {format(new Date(demoLog.created_at), 'yyyy-MM-dd')}
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-border px-4 py-5 sm:px-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-muted">{t(locale, '자산', 'Asset')}</dt>
                <dd className="mt-1 text-sm text-text">{demoLog.asset_symbol}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-muted">{t(locale, '전략', 'Strategy')}</dt>
                <dd className="mt-1 text-sm text-text">{demoLog.strategy_slug}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-muted">{t(locale, '결과', 'Outcome')}</dt>
                <dd className="mt-1 text-sm font-bold text-text">{t(locale, '승', 'WIN')}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-muted">PnL</dt>
                <dd className="mt-1 text-sm font-bold text-text">${Number(demoLog.pnl).toFixed(2)}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-muted">{t(locale, '가설', 'Thesis')}</dt>
                <dd className="mt-1 whitespace-pre-wrap rounded border border-border bg-panel p-4 font-mono text-sm text-text">{demoLog.thesis}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-muted">{t(locale, '복기', 'Lessons')}</dt>
                <dd className="mt-1 whitespace-pre-wrap rounded border border-border bg-panel p-4 font-mono text-sm text-text">{demoLog.lessons}</dd>
              </div>
            </dl>
          </div>
        </Card>
        <Card className="text-sm text-muted">
          {t(locale, '이 페이지는 데모 데이터로 표시되고 있습니다.', 'This page is currently rendered with demo data.')}
        </Card>
      </div>
    );
  }

  const { data: log, error } = await supabase
    .from('logs')
    .select('*, profiles(username, avatar_url, bio)')
    .eq('id', params.id)
    .single();

  if (error || !log) {
    notFound();
  }

  // View count increment (fire and forget in real app, here simple check)
  // In a real app, use a separate API route or RPC to avoid RLS block on UPDATE if not owner
  // For now, skip view count update on GET to keep it simple and safe.

  const isOwner = user?.id === log.user_id;

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-border bg-panel2">
        <div className="flex items-start justify-between px-4 py-5 sm:px-6">
          <div>
            <h1 className="font-display text-2xl font-bold leading-7 text-text sm:text-3xl sm:truncate">
              {log.title}
            </h1>
            <div className="mt-1 flex flex-col sm:flex-row sm:flex-wrap sm:mt-0 sm:space-x-6">
              <div className="mt-2 flex items-center text-sm text-muted">
                <User className="mr-1.5 h-5 w-5 flex-shrink-0 text-muted" />
                {log.profiles?.username}
              </div>
              <div className="mt-2 flex items-center text-sm text-muted">
                {t(locale, '작성일', 'Posted')}: {format(new Date(log.created_at), 'yyyy-MM-dd')}
              </div>
              {log.visibility === 'private' && (
                <div className="mt-2 flex items-center text-sm text-red">
                  <Lock className="mr-1.5 h-5 w-5 flex-shrink-0" />
                  {t(locale, '비공개 로그', 'Private Log')}
                </div>
              )}
            </div>
          </div>
          {isOwner && (
            <div className="flex space-x-3">
              <button className="inline-flex items-center rounded-md border border-border bg-panel px-4 py-2 text-sm font-medium text-text hover:border-red">
                {t(locale, '수정', 'Edit')}
              </button>
            </div>
          )}
        </div>
        
        <div className="border-t border-border px-4 py-5 sm:px-6">
          <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-muted">{t(locale, '자산', 'Asset')}</dt>
              <dd className="mt-1 text-sm text-text">{log.asset_symbol}</dd>
            </div>
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-muted">{t(locale, '전략', 'Strategy')}</dt>
              <dd className="mt-1 text-sm text-text">{log.strategy_slug}</dd>
            </div>
            
            {(log.outcome !== 'pending' || log.pnl) && (
                 <>
                    <div className="sm:col-span-1">
                      <dt className="text-sm font-medium text-muted">{t(locale, '결과', 'Outcome')}</dt>
                      <dd className={`mt-1 text-sm font-bold ${
                        log.outcome === 'win' ? 'text-text' : 
                        log.outcome === 'loss' ? 'text-red' : 'text-text'
                      }`}>
                        {log.outcome === 'win'
                          ? t(locale, '승', 'WIN')
                          : log.outcome === 'loss'
                            ? t(locale, '패', 'LOSS')
                            : t(locale, '본전', 'BREAKEVEN')}
                      </dd>
                    </div>
                    <div className="sm:col-span-1">
                      <dt className="text-sm font-medium text-muted">PnL</dt>
                      <dd className={`mt-1 text-sm font-bold ${
                        (log.pnl || 0) >= 0 ? 'text-text' : 'text-red'
                      }`}>
                        ${Number(log.pnl || 0).toFixed(2)}
                      </dd>
                    </div>
                 </>
            )}

            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-muted">{t(locale, '가설', 'Thesis')}</dt>
              <dd className="mt-1 whitespace-pre-wrap rounded border border-border bg-panel p-4 font-mono text-sm text-text">
                {log.thesis}
              </dd>
            </div>
            
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-muted">{t(locale, '복기', 'Lessons')}</dt>
              <dd className="mt-1 whitespace-pre-wrap rounded border border-border bg-panel p-4 font-mono text-sm text-text">
                {log.lessons}
              </dd>
            </div>

            {log.link && (
               <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-muted">{t(locale, '차트 링크', 'Chart Link')}</dt>
                  <dd className="mt-1 break-all text-sm text-red">
                    <a href={log.link} target="_blank" rel="noopener noreferrer">{log.link}</a>
                  </dd>
               </div>
            )}
          </dl>
        </div>
      </Card>

      <Comments logId={log.id} initialUser={user} />
    </div>
  );
}
