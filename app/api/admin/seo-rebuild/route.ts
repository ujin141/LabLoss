import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  // Admin check
  const { data: profile } = await supabase.from('profiles').select('subscription_tier').eq('id', user.id).single();
  if (profile?.subscription_tier !== 'admin') {
    return new NextResponse('Forbidden', { status: 403 });
  }

  revalidatePath('/');
  revalidatePath('/feed');
  revalidatePath('/strategies');
  revalidatePath('/assets');
  
  return new NextResponse('Rebuild triggered', { status: 200 });
}
