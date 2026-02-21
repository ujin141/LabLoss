'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash, Eye, EyeOff } from 'lucide-react';
import Card from '@/components/ui/Card';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

export default function AdminLogsTable({ logs }: { logs: any[] }) {
  const locale = useClientLocale();
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState('');

  const toggleVisibility = async (logId: string) => {
    setLoading(logId);
    setError('');
    const res = await fetch('/api/admin/toggle-visibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ logId }),
    });
    if (!res.ok) {
      setError(t(locale, '공개 상태 변경에 실패했습니다.', 'Failed to toggle visibility.'));
    }
    setLoading(null);
    router.refresh();
  };

  const deleteLog = async (logId: string) => {
    if (!confirm(t(locale, '정말 삭제하시겠습니까?', 'Are you sure?'))) return;
    setLoading(logId);
    setError('');
    const res = await fetch('/api/admin/delete-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ logId }),
    });
    if (!res.ok) {
      setError(t(locale, '로그 삭제에 실패했습니다.', 'Failed to delete log.'));
    }
    setLoading(null);
    router.refresh();
  };

  return (
    <Card className="overflow-hidden">
      {error && <p className="px-6 py-3 text-sm text-red">{error}</p>}
      <table className="min-w-full divide-y divide-border">
        <thead className="bg-panel2">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
              {t(locale, '제목', 'Title')}
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
              {t(locale, '작성자', 'Author')}
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
              {t(locale, '공개범위', 'Visibility')}
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
              {t(locale, '작업', 'Actions')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-panel">
          {logs.map((log) => (
            <tr key={log.id}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="max-w-xs truncate text-sm font-medium text-text">{log.title}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-muted">{log.profiles?.username}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`rounded-md border px-2 py-1 text-xs font-semibold uppercase ${log.visibility === 'public' ? 'border-border text-text' : 'border-red text-red'}`}>
                  {log.visibility === 'public' ? t(locale, '공개', 'Public') : t(locale, '비공개', 'Private')}
                </span>
              </td>
              <td className="space-x-2 whitespace-nowrap px-6 py-4 text-sm font-medium">
                <button
                  onClick={() => toggleVisibility(log.id)}
                  disabled={loading === log.id}
                  className="text-muted hover:text-text"
                >
                  {log.visibility === 'public' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => deleteLog(log.id)}
                  disabled={loading === log.id}
                  className="text-red hover:opacity-80"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
