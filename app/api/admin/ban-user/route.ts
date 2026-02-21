import { checkAdmin } from '@/lib/admin';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { error, user, supabase } = await checkAdmin();
  if (error) return error;

  const { userId } = await req.json();
  if (!userId) return new NextResponse('Missing userId', { status: 400 });

  await supabase.from('profiles').update({ is_banned: true }).eq('id', userId);

  await supabase.from('audit_events').insert({
    user_id: user?.id,
    action: 'BAN_USER',
    resource_type: 'user',
    resource_id: userId,
    ip_address: req.ip,
  });

  return new NextResponse('Banned', { status: 200 });
}

