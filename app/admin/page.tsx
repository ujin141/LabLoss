import { createClient } from '@/lib/supabase/server';
import { constructMetadata } from '@/lib/seo/metadata';
import { Users, FileText, Activity, AlertTriangle } from 'lucide-react';
import StatCard from '@/components/StatCard';
import { redirect } from 'next/navigation';
import Card from '@/components/ui/Card';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export const metadata = constructMetadata({
  title: 'Admin Dashboard - LabLoss',
  noIndex: true,
});

export default async function AdminDashboardPage() {
  const locale = getServerLocale();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier')
    .eq('id', user.id)
    .single();

  if (profile?.subscription_tier !== 'admin') {
    redirect('/dashboard');
  }

  // Fetch Stats
  const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
  const { count: logCount } = await supabase.from('logs').select('*', { count: 'exact', head: true });
  const { count: publicLogs } = await supabase.from('logs').select('*', { count: 'exact', head: true }).eq('visibility', 'public');
  const { count: pendingReports } = await supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'pending');

  // Fetch Users & Logs for Tables
  const { data: users } = await supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(5);
  const { data: logs } = await supabase.from('logs').select('*, profiles(username)').order('created_at', { ascending: false }).limit(5);

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold text-text">{t(locale, '관리자 대시보드', 'Admin Dashboard')}</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title={t(locale, '총 사용자', 'Total Users')} value={userCount || 0} icon={Users} />
        <StatCard title={t(locale, '총 로그', 'Total Logs')} value={logCount || 0} icon={FileText} />
        <StatCard title={t(locale, '공개 로그', 'Public Logs')} value={publicLogs || 0} icon={Activity} />
        <StatCard title={t(locale, '대기 신고', 'Pending Reports')} value={pendingReports || 0} icon={AlertTriangle} trend={{ value: t(locale, '긴급', 'Urgent'), isPositive: false }} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-text">{t(locale, '사용자', 'Users')}</h3>
            <a href="/admin/users" className="text-sm font-medium text-red hover:opacity-90">{t(locale, '전체 보기', 'View all')}</a>
          </div>
          <div className="overflow-auto">
            <table className="w-full min-w-[540px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="pb-2 font-medium">{t(locale, '사용자명', 'Username')}</th>
                  <th className="pb-2 font-medium">{t(locale, '등급', 'Tier')}</th>
                  <th className="pb-2 font-medium">{t(locale, '생성일', 'Created')}</th>
                </tr>
              </thead>
              <tbody>
                {(users || []).map((u: any) => (
                  <tr key={u.id} className="border-b border-border/60">
                    <td className="py-2 text-text">{u.username}</td>
                    <td className="py-2 text-muted">{u.subscription_tier}</td>
                    <td className="py-2 text-muted">{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-text">{t(locale, '로그', 'Logs')}</h3>
            <a href="/admin/logs" className="text-sm font-medium text-red hover:opacity-90">{t(locale, '전체 보기', 'View all')}</a>
          </div>
          <div className="overflow-auto">
            <table className="w-full min-w-[540px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted">
                  <th className="pb-2 font-medium">{t(locale, '제목', 'Title')}</th>
                  <th className="pb-2 font-medium">{t(locale, '작성자', 'Author')}</th>
                  <th className="pb-2 font-medium">{t(locale, '공개범위', 'Visibility')}</th>
                </tr>
              </thead>
              <tbody>
                {(logs || []).map((l: any) => (
                  <tr key={l.id} className="border-b border-border/60">
                    <td className="py-2 text-text">{l.title}</td>
                    <td className="py-2 text-muted">{l.profiles?.username}</td>
                    <td className="py-2 text-muted">{l.visibility}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
