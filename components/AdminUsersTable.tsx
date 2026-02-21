'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Card from '@/components/ui/Card';
import Select from '@/components/ui/Select';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

export default function AdminUsersTable({ users }: { users: any[] }) {
  const locale = useClientLocale();
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleRoleChange = async (userId: string, newRole: string) => {
    setLoading(userId);
    setError('');
    const res = await fetch('/api/admin/update-role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role: newRole }),
    });
    if (!res.ok) {
      setError(t(locale, '권한 변경 중 오류가 발생했습니다.', 'Failed to update role.'));
    }
    setLoading(null);
    router.refresh();
  };

  const handleBanToggle = async (userId: string, isBanned: boolean) => {
    setLoading(userId);
    setError('');
    const endpoint = isBanned ? '/api/admin/unban-user' : '/api/admin/ban-user';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    });
    if (!res.ok) {
      setError(
        isBanned
          ? t(locale, '차단 해제 중 오류가 발생했습니다.', 'Failed to unban user.')
          : t(locale, '차단 처리 중 오류가 발생했습니다.', 'Failed to ban user.')
      );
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
              {t(locale, '사용자', 'User')}
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">
              {t(locale, '권한', 'Role')}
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
          {users.map((user) => (
            <tr key={user.id}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-10 w-10">
                    <img className="h-10 w-10 rounded-full" src={user.avatar_url || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"%3E%3Crect fill="%232B2B31" width="40" height="40"/%3E%3Ctext x="50%25" y="50%25" dy=".35em" fill="%23A3A3AD" font-size="16" text-anchor="middle"%3E?%3C/text%3E%3C/svg%3E'} alt="" />
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-text">{user.username}</div>
                    <div className="text-sm text-muted">{user.full_name}</div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`rounded-md border px-2 py-1 text-xs font-semibold uppercase ${user.subscription_tier === 'admin' ? 'border-red text-red' : 'border-border text-muted'}`}>
                  {user.subscription_tier}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`rounded-md border px-2 py-1 text-xs font-semibold uppercase ${
                    user.is_banned ? 'border-red text-red' : 'border-border text-muted'
                  }`}
                >
                  {user.is_banned ? t(locale, '차단됨', 'Banned') : t(locale, '정상', 'Active')}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-muted">
                <div className="flex items-center gap-2">
                  <Select
                    disabled={loading === user.id}
                    value={user.subscription_tier}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    className="max-w-40"
                  >
                    <option value="free">{t(locale, '무료', 'Free')}</option>
                    <option value="pro">Pro</option>
                    <option value="admin">{t(locale, '관리자', 'Admin')}</option>
                  </Select>
                  <button
                    type="button"
                    disabled={loading === user.id}
                    onClick={() => handleBanToggle(user.id, !!user.is_banned)}
                    className={`rounded-md border px-3 py-2 text-xs font-semibold ${
                      user.is_banned ? 'border-border text-muted hover:text-text' : 'border-red text-red hover:opacity-90'
                    }`}
                  >
                    {user.is_banned ? t(locale, '해제', 'Unban') : t(locale, '차단', 'Ban')}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
