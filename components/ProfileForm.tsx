'use client';

import { useForm } from 'react-hook-form';
import { createClient } from '@/lib/supabase/client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

export default function ProfileForm({ user, profile }: { user: any, profile: any }) {
  const locale = useClientLocale();
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const { register, handleSubmit } = useForm({
    defaultValues: {
      bio: profile?.bio || '',
      website: profile?.website || '',
    },
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        bio: data.bio,
        website: data.website,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (error) {
      setMsg(t(locale, '프로필 업데이트 실패', 'Error updating profile'));
    } else {
      setMsg(t(locale, '프로필이 업데이트되었습니다.', 'Profile updated!'));
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-lg">
      {msg && <p className="text-sm text-muted">{msg}</p>}
      
      <div>
        <label className="block text-sm font-medium text-muted">{t(locale, '사용자명', 'Username')}</label>
        <Input
          disabled
          value={profile?.username}
          className="mt-1 bg-panel"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-muted">{t(locale, '소개', 'Bio')}</label>
        <Textarea
          rows={3}
          {...register('bio')}
          className="mt-1"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-muted">{t(locale, '웹사이트', 'Website')}</label>
        <Input
          {...register('website')}
          className="mt-1"
        />
      </div>

      <Button
        type="submit"
        disabled={loading}
      >
        {loading ? t(locale, '저장 중...', 'Saving...') : t(locale, '프로필 저장', 'Save Profile')}
      </Button>
    </form>
  );
}
