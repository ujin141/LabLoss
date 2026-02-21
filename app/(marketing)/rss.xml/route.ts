import { createClient } from '@/lib/supabase/server';
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from '@/lib/constants';

export async function GET() {
  const supabase = await createClient();
  const { data: logs } = await supabase
    .from('logs')
    .select('*, profiles(username)')
    .eq('visibility', 'public')
    .order('created_at', { ascending: false })
    .limit(20);

  const feed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>${SITE_NAME}</title>
    <link>${SITE_URL}</link>
    <description>${SITE_DESCRIPTION}</description>
    <language>en</language>
    ${logs
      ?.map((log) => {
        return `
      <item>
        <title>${log.title}</title>
        <link>${SITE_URL}/log/${log.id}</link>
        <description>${log.thesis}</description>
        <author>${log.profiles.username}</author>
        <pubDate>${new Date(log.created_at).toUTCString()}</pubDate>
      </item>
    `;
      })
      .join('')}
  </channel>
</rss>`;

  return new Response(feed, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
