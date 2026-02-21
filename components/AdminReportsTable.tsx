'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Card from '@/components/ui/Card';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

export default function AdminReportsTable({ reports }: { reports: any[] }) {
  const locale = useClientLocale();
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState('');

  const updateStatus = async (id: string, status: string) => {
    setLoading(id);
    setError('');
    const res = await fetch('/api/admin/resolve-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportId: id, status }),
    });
    if (!res.ok) {
      setError(t(locale, '신고 상태 변경에 실패했습니다.', 'Failed to update report status.'));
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
              {t(locale, '유형 / 대상', 'Type / Target')}
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
              {t(locale, '사유', 'Reason')}
            </th>
             <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
              {t(locale, '신고자', 'Reporter')}
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
              {t(locale, '상태', 'Status')}
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
              {t(locale, '작업', 'Actions')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-panel">
          {reports.map((report) => (
            <tr key={report.id}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium capitalize text-text">{report.target_type}</div>
                <div className="text-xs text-muted">{report.target_id}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-text">{report.reason}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-muted">{report.profiles?.username || t(locale, '익명', 'Anon')}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`rounded-md border px-2 py-1 text-xs font-semibold uppercase ${report.status === 'pending' ? 'border-red text-red' : 'border-border text-text'}`}>
                  {report.status === 'pending'
                    ? t(locale, '대기', 'Pending')
                    : report.status === 'resolved'
                      ? t(locale, '해결', 'Resolved')
                      : t(locale, '기각', 'Dismissed')}
                </span>
              </td>
              <td className="space-x-2 whitespace-nowrap px-6 py-4 text-sm font-medium">
                <button
                  onClick={() => updateStatus(report.id, 'resolved')}
                  disabled={loading === report.id}
                  className="text-muted hover:text-text"
                >
                  {t(locale, '해결', 'Resolve')}
                </button>
                <button
                  onClick={() => updateStatus(report.id, 'dismissed')}
                  disabled={loading === report.id}
                  className="text-red hover:opacity-80"
                >
                  {t(locale, '기각', 'Dismiss')}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
