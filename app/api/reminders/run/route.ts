import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { adminClient } from '@/lib/supabase/admin';

type ReminderItem = {
  type: 'incomplete_log' | 'payment_recovery';
  message: string;
  ctaHref: string;
  ctaLabel: string;
  fingerprint: string;
};

export async function POST(_req: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const reminders: ReminderItem[] = [];
  const now = Date.now();
  const reminderCooldownHours: Record<ReminderItem['type'], number> = {
    incomplete_log: 12,
    payment_recovery: 24,
  };

  const { data: latestPrivate } = await adminClient
    .from('logs')
    .select('id, title, thesis, lessons, created_at')
    .eq('user_id', user.id)
    .eq('visibility', 'private')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (
    latestPrivate &&
    ((latestPrivate.thesis || '').length < 120 || (latestPrivate.lessons || '').length < 120)
  ) {
    reminders.push({
      type: 'incomplete_log',
      message: 'Your latest private log is incomplete. Finish it and publish to unlock stronger analytics.',
      ctaHref: '/create',
      ctaLabel: 'Complete Log',
      fingerprint: `incomplete:${latestPrivate.id}`,
    });
  }

  const { data: funnelRows } = await adminClient
    .from('audit_events')
    .select('resource_id, created_at')
    .eq('action', 'FUNNEL_EVENT')
    .eq('user_id', user.id)
    .in('resource_id', ['checkout_start', 'checkout_complete'])
    .order('created_at', { ascending: false })
    .limit(30);

  const latestStart = funnelRows?.find((row) => row.resource_id === 'checkout_start');
  const latestComplete = funnelRows?.find((row) => row.resource_id === 'checkout_complete');
  if (latestStart && (!latestComplete || new Date(latestStart.created_at) > new Date(latestComplete.created_at))) {
    reminders.push({
      type: 'payment_recovery',
      message: 'You left during checkout. Resume and unlock Pro analytics instantly.',
      ctaHref: '/pricing',
      ctaLabel: 'Resume Upgrade',
      fingerprint: `recovery:${new Date(latestStart.created_at).toISOString().slice(0, 13)}`,
    });
  }

  const { data: recentReminderEvents } = await adminClient
    .from('audit_events')
    .select('resource_id, created_at, details')
    .eq('action', 'REMINDER_EVENT')
    .eq('user_id', user.id)
    .gte('created_at', new Date(now - 1000 * 60 * 60 * 48).toISOString())
    .order('created_at', { ascending: false })
    .limit(100);

  const isSuppressed = (candidate: ReminderItem) => {
    const cooldownMs = reminderCooldownHours[candidate.type] * 60 * 60 * 1000;
    return (recentReminderEvents || []).some((event) => {
      if (event.resource_id !== candidate.type) return false;
      const createdAtMs = new Date(event.created_at).getTime();
      const sameFingerprint = event?.details?.fingerprint === candidate.fingerprint;
      const withinCooldown = now - createdAtMs < cooldownMs;
      return sameFingerprint || withinCooldown;
    });
  };

  const finalReminders = reminders.filter((item) => !isSuppressed(item));

  if (finalReminders.length > 0) {
    await adminClient.from('audit_events').insert(
      finalReminders.map((item) => ({
        user_id: user.id,
        action: 'REMINDER_EVENT',
        resource_type: 'reminder',
        resource_id: item.type,
        details: item,
      }))
    );
  }

  return NextResponse.json({ ok: true, reminders: finalReminders });
}
