import { createClient } from '@/lib/supabase/server';
import Card from '@/components/ui/Card';
import LogCard from '@/components/LogCard';
import { constructMetadata } from '@/lib/seo/metadata';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export async function generateMetadata({ params }: { params: { username: string } }) {
  return constructMetadata({
    title: `${params.username} Profile - LabLoss`,
    description: `Public research profile for ${params.username}.`,
    path: `/profile/${params.username}`,
  });
}

export default async function ProfilePage({ params }: { params: { username: string } }) {
  const locale = getServerLocale();
  const supabase = await createClient();
  const username = params.username;

  const { data: profile } = await supabase.from('profiles').select('id, username, bio, avatar_url, created_at').eq('username', username).maybeSingle();

  let logs: any[] = [];
  if (profile?.id) {
    const { data } = await supabase
      .from('logs')
      .select('*, profiles(username, avatar_url)')
      .eq('visibility', 'public')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(12);
    logs = data || [];
  }

  const displayLogs =
    logs.length > 0
      ? logs
      : Array.from({ length: 4 }).map((_, idx) => ({
          id: `demo-profile-${username}-${idx + 1}`,
          title: `[DEMO] ${username} research entry #${idx + 1}`,
          thesis: 'Demo profile entry shown when user has no public logs.',
          lessons: 'Risk routine and journaling discipline are emphasized.',
          asset_symbol: idx % 2 === 0 ? 'BTC' : 'SPY',
          strategy_slug: idx % 2 === 0 ? 'swing-trading' : 'scalping',
          visibility: 'public',
          outcome: idx % 2 === 0 ? 'win' : 'loss',
          pnl: idx % 2 === 0 ? 190 : -130,
          created_at: new Date(Date.now() - idx * 1000 * 60 * 60 * 10).toISOString(),
          view_count: 10 + idx * 4,
          profiles: { username, avatar_url: null },
        }));

  return (
    <div className="space-y-6">
      <Card className="border-border bg-panel2">
        <h1 className="font-display text-3xl font-bold text-text">@{username}</h1>
        <p className="mt-2 text-sm text-muted">
          {profile?.bio || t(locale, '프로필 소개가 아직 없습니다.', 'No bio yet.')}
        </p>
      </Card>

      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-text">{t(locale, '공개 로그', 'Public logs')}</h2>
        {displayLogs.map((log) => (
          <LogCard key={log.id} log={log} />
        ))}
      </div>
    </div>
  );
}
