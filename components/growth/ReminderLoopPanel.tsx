'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Card from '@/components/ui/Card';
import { buttonClasses } from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

type ReminderItem = {
  type: 'incomplete_log' | 'payment_recovery';
  message: string;
  ctaHref: string;
  ctaLabel: string;
  fingerprint?: string;
};

export default function ReminderLoopPanel() {
  const locale = useClientLocale();
  const [items, setItems] = useState<ReminderItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch('/api/reminders/run', { method: 'POST' });
        if (!res.ok) return;
        const json = await res.json();
        const raw = (json?.reminders || []) as ReminderItem[];
        const now = Date.now();
        const filtered = raw.filter((item) => {
          const key = `reminder_seen_${item.type}_${item.fingerprint || 'na'}`;
          const lastSeen = Number(localStorage.getItem(key) || 0);
          // UI-level dedupe: hide same reminder for 6 hours.
          if (now - lastSeen < 1000 * 60 * 60 * 6) return false;
          localStorage.setItem(key, String(now));
          return true;
        });
        setItems(filtered);
      } finally {
        setLoaded(true);
      }
    };
    run();
  }, []);

  if (!loaded || items.length === 0) return null;

  return (
    <Card className="border-red/30 bg-panel2">
      <h3 className="font-display text-lg font-bold text-text">{t(locale, '복귀 리마인드', 'Recovery Reminders')}</h3>
      <div className="mt-3 space-y-3">
        {items.map((item) => (
          <div key={item.type} className="rounded-lg border border-border bg-panel p-3">
            <p className="text-sm text-text">{item.message}</p>
            <Link href={item.ctaHref} className={`${buttonClasses('primary')} mt-3`}>
              {item.ctaLabel}
            </Link>
          </div>
        ))}
      </div>
    </Card>
  );
}
