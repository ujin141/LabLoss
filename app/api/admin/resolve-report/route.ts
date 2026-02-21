import { checkAdmin } from '@/lib/admin';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { error, user, supabase } = await checkAdmin();
  if (error) return error;

  const { reportId, status } = await req.json();

  if (!reportId || !status) return new NextResponse('Missing fields', { status: 400 });

  await supabase.from('reports').update({ status }).eq('id', reportId);

  await supabase.from('audit_events').insert({
    user_id: user?.id,
    action: 'RESOLVE_REPORT',
    resource_type: 'report',
    resource_id: reportId,
    details: { status },
    ip_address: req.ip,
  });

  return new NextResponse('Updated', { status: 200 });
}
