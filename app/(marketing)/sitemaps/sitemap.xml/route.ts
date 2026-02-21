import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/constants';

export async function GET() {
  const supabase = await createClient();
  const { data: pages } = await supabase
    .from('seo_pages')
    .select('path, last_mod, change_freq, priority')
    .eq('is_indexable', true);

  const staticPaths = [
    '',
    '/pricing',
    '/rules',
    '/blog',
    '/feed',
    '/strategies',
    '/assets',
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticPaths
    .map((path) => {
      return `
  <url>
    <loc>${SITE_URL}${path}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>`;
    })
    .join('')}
  ${pages
    ?.map((page) => {
      return `
  <url>
    <loc>${SITE_URL}${page.path}</loc>
    <lastmod>${new Date(page.last_mod).toISOString()}</lastmod>
    <changefreq>${page.change_freq || 'weekly'}</changefreq>
    <priority>${page.priority || 0.5}</priority>
  </url>`;
    })
    .join('')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
