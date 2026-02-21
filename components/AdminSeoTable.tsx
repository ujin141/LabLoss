'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import { buttonClasses } from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

export default function AdminSeoTable({ pages }: { pages: any[] }) {
  const locale = useClientLocale();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const rebuildIndex = async () => {
    setLoading(true);
    setMsg(t(locale, '재빌드 중...', 'Rebuilding...'));
    
    // In real app, this would call an API that re-generates sitemap.xml or pings Google
    // For now, we simulate calling the endpoint
    try {
        const res = await fetch('/api/admin/seo-rebuild', { method: 'POST' });
        if (res.ok) setMsg(t(locale, '인덱스 재빌드 신호를 보냈습니다.', 'Index rebuild signal sent.'));
        else setMsg(t(locale, '신호 전송 오류', 'Error sending signal.'));
    } catch {
        setMsg(t(locale, '오류가 발생했습니다.', 'Error.'));
    }
    
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="font-display text-lg font-medium text-text">{t(locale, '인덱싱 가능 페이지', 'Indexable Pages')} ({pages.length})</h2>
        <div className="flex items-center space-x-4">
             {msg && <span className="text-sm text-muted">{msg}</span>}
            <button
            onClick={rebuildIndex}
            disabled={loading}
            className={buttonClasses('primary')}
            >
            {loading ? t(locale, '재빌드 중...', 'Rebuilding...') : t(locale, '인덱스 재빌드', 'Rebuild Index')}
            </button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <table className="min-w-full divide-y divide-border">
          <thead className="bg-panel2">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">{t(locale, '경로', 'Path')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">{t(locale, '유형', 'Type')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">{t(locale, '수정일', 'Last Mod')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-panel">
            {pages.map((page) => (
              <tr key={page.path}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-text">{page.path}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">{page.type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">{new Date(page.last_mod).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
