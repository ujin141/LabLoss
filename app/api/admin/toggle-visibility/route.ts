import { checkAdmin } from '@/lib/admin';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { error, user, supabase } = await checkAdmin();
  if (error) return error;

  const { logId } = await req.json();

  if (!logId) return new NextResponse('Missing fields', { status: 400 });

  const { data: log } = await supabase.from('logs').select('visibility').eq('id', logId).single();
  const newVis = log?.visibility === 'public' ? 'private' : 'public';

  await supabase.from('logs').update({ visibility: newVis, is_public: newVis === 'public' }).eq('id', logId);

  // SEO update handled by trigger
  // Audit Log
  await supabase.from('audit_events').insert({
    user_id: user?.id,
    action: 'TOGGLE_VISIBILITY',
    resource_type: 'log',
    resource_id: logId,
    details: { old_vis: log?.visibility, new_vis: newVis },
    ip_address: req.ip,
  });

  return new NextResponse('Updated', { status: 200 });
}
