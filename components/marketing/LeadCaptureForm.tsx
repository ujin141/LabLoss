'use client';

import { FormEvent, useState } from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';
import { trackFunnelEvent } from '@/lib/funnel-client';

export default function LeadCaptureForm({
  source = 'landing_hero',
  variant = 'A',
}: {
  source?: string;
  variant?: 'A' | 'B';
}) {
  const locale = useClientLocale();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/marketing/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source }),
      });

      if (!response.ok) {
        setMessage(t(locale, '등록 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.', 'Submission failed. Please try again.'));
      } else {
        setMessage(t(locale, '등록 완료! 베타 초대 소식을 이메일로 보내드릴게요.', 'Done! We will send beta invite updates to your inbox.'));
        trackFunnelEvent({
          event: 'lead_submit',
          source,
          variant,
          meta: { email_domain: email.split('@')[1] || '' },
        });
        setEmail('');
      }
    } catch {
      setMessage(t(locale, '네트워크 오류가 발생했습니다. 다시 시도해주세요.', 'Network error. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t(locale, '이메일을 입력하세요', 'Enter your email')}
          className="sm:flex-1"
        />
        <Button type="submit" disabled={loading} className="sm:min-w-40">
          {loading ? t(locale, '등록 중...', 'Submitting...') : t(locale, '무료 베타 등록', 'Join Free Beta')}
        </Button>
      </div>
      {message && <p className="text-xs text-muted">{message}</p>}
    </form>
  );
}
