'use client';

import { FormEvent, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';
import { trackFunnelEvent } from '@/lib/funnel-client';

export default function AuthPanel() {
  const locale = useClientLocale();
  const supabase = createClient();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage(error.message);
      } else {
        router.push('/dashboard');
        router.refresh();
      }
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setMessage(error.message);
    } else {
      trackFunnelEvent({
        event: 'signup_complete',
        source: 'auth_panel_signup',
        variant: 'A',
      });
      setMessage(t(locale, '회원가입 완료. 이메일 인증 후 로그인하세요.', 'Sign up complete. Verify your email, then sign in.'));
      setMode('login');
    }
    setLoading(false);
  };

  return (
    <Card className="border-red/30 bg-panel2">
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={`rounded-md px-3 py-1 text-sm ${mode === 'login' ? 'bg-red text-text' : 'text-muted hover:text-text'}`}
        >
          {t(locale, '로그인', 'Sign in')}
        </button>
        <button
          type="button"
          onClick={() => setMode('signup')}
          className={`rounded-md px-3 py-1 text-sm ${mode === 'signup' ? 'bg-red text-text' : 'text-muted hover:text-text'}`}
        >
          {t(locale, '회원가입', 'Sign up')}
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t(locale, '이메일', 'Email')}
        />
        <Input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t(locale, '비밀번호 (8자 이상)', 'Password (min 8 chars)')}
        />
        <Button type="submit" disabled={loading} className="w-full">
          {loading
            ? t(locale, '처리 중...', 'Working...')
            : mode === 'login'
              ? t(locale, '로그인', 'Sign in')
              : t(locale, '회원가입', 'Create account')}
        </Button>
      </form>
      {message && <p className="mt-3 text-sm text-muted">{message}</p>}
    </Card>
  );
}
