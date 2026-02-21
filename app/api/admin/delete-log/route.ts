import { checkAdmin } from '@/lib/admin';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { error, user, supabase } = await checkAdmin();
  if (error) return error;

  const { logId } = await req.json();

  if (!logId) return new NextResponse('Missing fields', { status: 400 });

  await supabase.from('logs').delete().eq('id', logId);

  await supabase.from('audit_events').insert({
    user_id: user?.id,
    action: 'DELETE_LOG',
    resource_type: 'log',
    resource_id: logId,
    ip_address: req.ip,
  });

  return new NextResponse('Deleted', { status: 200 });
}
