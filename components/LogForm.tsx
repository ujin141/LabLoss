'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

export default function LogForm() {
  const locale = useClientLocale();
  const formSchema = z.object({
    title: z.string().min(5, t(locale, '제목은 최소 5자입니다.', 'Title must be at least 5 characters')),
    thesis: z.string().min(10, t(locale, '가설이 너무 짧습니다. (최소 10자)', 'Thesis too short (min 10)')),
    lessons: z.string().min(10, t(locale, '복기 내용이 너무 짧습니다. (최소 10자)', 'Lessons too short (min 10)')),
    asset_symbol: z.string().min(1, t(locale, '필수 입력', 'Required')),
    strategy_slug: z.string().min(1, t(locale, '필수 입력', 'Required')),
    link: z.string().optional(),
    visibility: z.enum(['private', 'public']),
    outcome: z.enum(['pending', 'win', 'loss', 'breakeven']).optional(),
    pnl: z.number().optional().nullable(),
    log_type: z.enum(['trade', 'backtest']).optional(),
  });

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limits, setLimits] = useState<{ privateLogLimit: number | null; privateLogCount: number; isPro: boolean } | null>(null);

  useEffect(() => {
    fetch('/api/limits')
      .then((r) => r.json())
      .then((d) => setLimits({ privateLogLimit: d.privateLogLimit, privateLogCount: d.privateLogCount, isPro: d.isPro }))
      .catch(() => setLimits({ privateLogLimit: 5, privateLogCount: 0, isPro: false }));
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      visibility: 'private',
      outcome: 'pending',
      pnl: null,
      log_type: 'trade',
    },
  });

  const visibility = form.watch('visibility');
  const atPrivateLimit =
    limits &&
    limits.privateLogLimit != null &&
    visibility === 'private' &&
    limits.privateLogCount >= limits.privateLogLimit;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    setError(null);

    if (values.visibility === 'public') {
      if (values.thesis.length < 120 || values.lessons.length < 120) {
        setError(t(locale, '공개 로그는 Thesis/Lessons 각각 120자 이상이어야 합니다.', 'Public logs require Thesis and Lessons to be at least 120 characters.'));
        setLoading(false);
        return;
      }
    }

    if (atPrivateLimit) {
      setError(t(locale, '비공개 로그 한도에 도달했습니다. Pro로 업그레이드하면 무제한입니다.', 'Private log limit reached. Upgrade to Pro for unlimited.'));
      setLoading(false);
      return;
    }

    const res = await fetch('/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: values.title,
        thesis: values.thesis,
        lessons: values.lessons,
        asset_symbol: values.asset_symbol,
        strategy_slug: values.strategy_slug,
        link: values.link,
        visibility: values.visibility,
        outcome: values.outcome || 'pending',
        pnl: values.pnl ?? 0,
        log_type: values.log_type || 'trade',
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || t(locale, '저장 실패', 'Save failed'));
      setLoading(false);
      return;
    }
    router.push('/dashboard');
    router.refresh();
    setLoading(false);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      {error && (
        <div className="rounded-md border border-red px-4 py-3 text-sm text-red">
          {error}
        </div>
      )}

      <Card>
        <label className="mb-2 block text-xs uppercase tracking-wide text-muted">{t(locale, '제목', 'Title')}</label>
        <Input
          {...form.register('title')}
          placeholder={t(locale, '예: 4시간봉 돌파 기반 BTC 롱', 'e.g. Long BTC on 4h Breakout')}
        />
        {form.formState.errors.title && (
          <p className="mt-1 text-sm text-red">{form.formState.errors.title.message}</p>
        )}
      </Card>

      <Card className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted">{t(locale, '자산', 'Asset')}</label>
          <Input
            {...form.register('asset_symbol')}
            className="uppercase"
            placeholder="BTC"
          />
           {form.formState.errors.asset_symbol && (
            <p className="mt-1 text-sm text-red">{form.formState.errors.asset_symbol.message}</p>
          )}
        </div>
        <div>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted">{t(locale, '전략', 'Strategy')}</label>
          <Input
            {...form.register('strategy_slug')}
            className="lowercase"
            placeholder="swing-trading"
          />
           {form.formState.errors.strategy_slug && (
            <p className="mt-1 text-sm text-red">{form.formState.errors.strategy_slug.message}</p>
          )}
        </div>
      </Card>

      <Card>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted">{t(locale, '가설', 'Thesis')}</label>
        <Textarea
          {...form.register('thesis')}
          rows={4}
          placeholder={t(locale, 'RSI 강세 다이버전스와 거래량 증가를 확인...', 'I observed a bullish divergence on RSI...')}
        />
         {form.formState.errors.thesis && (
          <p className="mt-1 text-sm text-red">{form.formState.errors.thesis.message}</p>
        )}
      </Card>

      <Card>
        <label className="mb-2 block text-xs uppercase tracking-wide text-muted">{t(locale, '복기', 'Lessons')}</label>
        <Textarea
          {...form.register('lessons')}
          rows={4}
          placeholder={t(locale, '확인 봉 마감 후 진입했어야 했음...', 'I should have waited for confirmation...')}
        />
         {form.formState.errors.lessons && (
          <p className="mt-1 text-sm text-red">{form.formState.errors.lessons.message}</p>
        )}
      </Card>

      <Card className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted">{t(locale, '결과', 'Outcome')}</label>
          <Select
            {...form.register('outcome')}
          >
            <option value="pending">{t(locale, '대기', 'Pending')}</option>
            <option value="win">{t(locale, '승', 'Win')}</option>
            <option value="loss">{t(locale, '패', 'Loss')}</option>
            <option value="breakeven">{t(locale, '본전', 'Breakeven')}</option>
          </Select>
        </div>
        <div>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted">PnL ($)</label>
          <Input
            type="number"
            step="0.01"
            {...form.register('pnl', { valueAsNumber: true })}
            placeholder="0.00"
          />
        </div>
      </Card>

      <Card>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted">{t(locale, '차트 링크', 'Chart Link')}</label>
        <Input
          {...form.register('link')}
          placeholder="https://www.tradingview.com/x/..."
        />
      </Card>

      {limits && !limits.isPro && limits.privateLogLimit != null && (
        <Card className="border-red/40 bg-panel2">
          <p className="text-sm text-text">
            {t(locale, '비공개 로그', 'Private logs')}: {limits.privateLogCount} / {limits.privateLogLimit}.{' '}
            {t(locale, 'Pro에서 무제한.', 'Unlimited on Pro.')}
          </p>
          <Link href="/pricing" className={buttonClasses('ghost') + ' mt-2 text-sm'}>
            {t(locale, 'LabLoss Pro 업그레이드', 'Upgrade to LabLoss Pro')}
          </Link>
        </Card>
      )}

      {limits?.isPro && (
        <Card>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted">{t(locale, '로그 유형', 'Log type')}</label>
          <Select {...form.register('log_type')}>
            <option value="trade">{t(locale, '실거래', 'Trade')}</option>
            <option value="backtest">{t(locale, '백테스트', 'Backtest')}</option>
          </Select>
          <p className="mt-2 text-xs text-muted">
            {t(locale, '전략 백테스트 결과는 전략 페이지에서 별도로 확인할 수 있습니다.', 'Backtest logs appear in the strategy backtesting section.')}
          </p>
        </Card>
      )}

      <Card>
          <label className="mb-2 block text-xs uppercase tracking-wide text-muted">{t(locale, '공개 범위', 'Visibility')}</label>
        <Select
          {...form.register('visibility')}
        >
          <option value="private">{t(locale, '비공개 (나만 보기)', 'Private (Only you)')}</option>
          <option value="public">{t(locale, '공개 (모두 보기)', 'Public (Everyone sees it)')}</option>
        </Select>
        <p className="mt-2 text-xs text-muted">
          {t(locale, '공개 로그는 Thesis/Lessons 각각 최소 120자 필요', 'Public logs require min 120 chars for Thesis and Lessons.')}
        </p>
      </Card>

      {atPrivateLimit && (
        <div className="rounded-md border border-red bg-red/10 px-4 py-3 text-sm text-red">
          {t(locale, '비공개 로그 한도에 도달했습니다. 공개로 저장하거나 Pro로 업그레이드하세요.', 'Private limit reached. Save as public or upgrade to Pro.')}{' '}
          <Link href="/pricing" className="underline">{t(locale, '업그레이드', 'Upgrade')}</Link>
        </div>
      )}

      <Button
        type="submit"
        disabled={loading || (atPrivateLimit && visibility === 'private')}
        className="w-full py-3"
      >
        {loading ? <Loader2 className="animate-spin h-5 w-5" /> : t(locale, '로그 저장', 'Save Log')}
      </Button>
    </form>
  );
}
