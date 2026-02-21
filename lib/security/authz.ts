import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function requireAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, subscription_tier, is_banned')
    .eq('id', user.id)
    .single();

  if (profile?.is_banned) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: 'Forbidden: banned user' }, { status: 403 }),
    };
  }

  return {
    ok: true as const,
    user,
    profile,
    supabase,
  };
}

export async function requireAdminUser() {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth;

  if (auth.profile?.subscription_tier !== 'admin') {
    return {
      ok: false as const,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    };
  }

  return auth;
}

