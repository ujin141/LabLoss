import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Users, FileText, Flag, BarChart2, Globe, FileEdit, LayoutDashboard } from 'lucide-react';
import Logo from '@/components/brand/Logo';
import { t } from '@/lib/i18n';
import { getServerLocale } from '@/lib/i18n-server';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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

  const nav = [
    { name: t(locale, '대시보드', 'Dashboard'), href: '/admin', icon: LayoutDashboard },
    { name: t(locale, '사용자', 'Users'), href: '/admin/users', icon: Users },
    { name: t(locale, '로그', 'Logs'), href: '/admin/logs', icon: FileText },
    { name: t(locale, '신고', 'Reports'), href: '/admin/reports', icon: Flag },
    { name: 'SEO', href: '/admin/seo', icon: Globe },
    { name: t(locale, '콘텐츠', 'Content'), href: '/admin/content', icon: FileEdit },
    { name: t(locale, '지표', 'Metrics'), href: '/admin/metrics', icon: BarChart2 },
  ];

  return (
    <div className="flex min-h-screen bg-bg text-text">
      <div className="w-64 border-r border-border bg-panel">
        <div className="border-b border-border p-4">
          <Logo variant="lockup" size={24} />
          <p className="mt-2 text-xs uppercase tracking-wide text-muted">{t(locale, '관리자 콘솔', 'Admin Console')}</p>
        </div>
        <nav className="mt-4 space-y-1 px-2">
          {nav.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="group flex items-center rounded-md px-2 py-2 text-sm font-medium text-muted hover:bg-panel2 hover:text-text"
            >
              <item.icon className="mr-3 h-5 w-5 text-muted group-hover:text-text" />
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="fixed bottom-0 w-64 border-t border-border p-4">
          <Link href="/" className="text-sm text-muted hover:text-text">
            {t(locale, '앱으로 나가기', 'Exit to App')}
          </Link>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-8">
        {children}
        <div className="mt-8 rounded-xl border border-red/30 bg-panel2 p-4">
          <p className="text-sm text-text">
            {t(locale, '운영 전환 루프: 신고 처리 → 콘텐츠 보강 → SEO 재빌드 → 유입 회복', 'Ops conversion loop: moderate reports → improve content → rebuild SEO → recover growth')}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link href="/admin/seo" className="text-xs font-semibold text-red hover:opacity-90">SEO</Link>
            <Link href="/admin/content" className="text-xs font-semibold text-red hover:opacity-90">{t(locale, '콘텐츠', 'Content')}</Link>
            <Link href="/admin/metrics" className="text-xs font-semibold text-red hover:opacity-90">{t(locale, '지표', 'Metrics')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
