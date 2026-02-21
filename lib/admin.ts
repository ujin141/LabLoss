import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function checkAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: new NextResponse('Unauthorized', { status: 401 }), user: null, supabase };
  }

  const { data: profile } = await supabase.from('profiles').select('subscription_tier').eq('id', user.id).single();

  if (profile?.subscription_tier !== 'admin') {
    return { error: new NextResponse('Forbidden', { status: 403 }), user, supabase };
  }

  return { error: null, user, supabase };
}
