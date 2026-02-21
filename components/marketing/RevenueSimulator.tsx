'use client';

import { useMemo, useState } from 'react';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

function formatUsd(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

export default function RevenueSimulator() {
  const locale = useClientLocale();
  const [monthlyTrades, setMonthlyTrades] = useState(35);
  const [avgLoss, setAvgLoss] = useState(180);
  const [mistakeReduction, setMistakeReduction] = useState(22);

  const projectedRecovery = useMemo(() => {
    const monthlyLeakage = monthlyTrades * avgLoss;
    return Math.max(0, monthlyLeakage * (mistakeReduction / 100));
  }, [monthlyTrades, avgLoss, mistakeReduction]);

  return (
    <Card className="space-y-4 border-red/30 bg-panel2">
      <div>
        <h3 className="font-display text-xl font-bold text-text">{t(locale, '손실 회복 시뮬레이터', 'Loss Recovery Simulator')}</h3>
        <p className="text-sm text-muted">
          {t(locale, '반복 실수를 줄였을 때 월간 회복 가능 금액을 추정합니다.', 'Estimate potential monthly recovery by reducing repeated mistakes.')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="space-y-1 text-xs text-muted">
          {t(locale, '월 거래 수', 'Trades / month')}
          <Input type="number" min={1} value={monthlyTrades} onChange={(e) => setMonthlyTrades(Number(e.target.value || 0))} />
        </label>
        <label className="space-y-1 text-xs text-muted">
          {t(locale, '평균 손실', 'Avg loss / trade')}
          <Input type="number" min={1} value={avgLoss} onChange={(e) => setAvgLoss(Number(e.target.value || 0))} />
        </label>
        <label className="space-y-1 text-xs text-muted">
          {t(locale, '실수 감소율(%)', 'Mistake reduction (%)')}
          <Input type="number" min={1} max={90} value={mistakeReduction} onChange={(e) => setMistakeReduction(Number(e.target.value || 0))} />
        </label>
      </div>

      <div className="rounded-lg border border-border bg-panel p-4">
        <p className="text-xs uppercase tracking-wide text-muted">{t(locale, '예상 월 회복액', 'Projected monthly recovery')}</p>
        <p className="tabular mt-1 text-3xl font-bold text-text">{formatUsd(projectedRecovery)}</p>
      </div>
    </Card>
  );
}
