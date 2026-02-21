import { createClient } from '@/lib/supabase/server';

export async function getIndexablePages() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('seo_pages')
    .select('path, last_mod, change_freq, priority')
    .eq('is_indexable', true);
  return data || [];
}

export async function requestRevalidation(path: string) {
  // Call internal API to revalidate
  await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/revalidate?path=${path}&secret=${process.env.REVALIDATE_SECRET}`, {
    method: 'GET',
  });
}
