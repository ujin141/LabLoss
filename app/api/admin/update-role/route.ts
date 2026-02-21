import { checkAdmin } from '@/lib/admin';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { error, user, supabase } = await checkAdmin();
  if (error) return error;

  const { userId, role } = await req.json();

  if (!userId || !role) return new NextResponse('Missing fields', { status: 400 });

  await supabase.from('profiles').update({ subscription_tier: role }).eq('id', userId);

  await supabase.from('audit_events').insert({
    user_id: user?.id,
    action: 'UPDATE_ROLE',
    resource_type: 'user',
    resource_id: userId,
    details: { new_role: role },
    ip_address: req.ip,
  });

  return new NextResponse('Updated', { status: 200 });
}
