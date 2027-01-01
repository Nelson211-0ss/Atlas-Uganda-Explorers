import { revalidatePath, revalidateTag } from 'next/cache';
import { supabaseKey, supabaseUrl } from '@/lib/supabase-config';

// The dashboard calls this after a change so that the public pages update at once.
export async function POST(req: Request) {
  const token = req.headers.get('authorization') ?? '';
  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/is_admin`, { method: 'POST', cache: 'no-store', headers: { apikey: supabaseKey, Authorization: token, 'Content-Type': 'application/json' }, body: '{}' });
  if (!res.ok || (await res.json()) !== true) return Response.json({ error: 'Not allowed' }, { status: 403 });
  revalidateTag('content', { expire: 0 });
  revalidatePath('/', 'layout');
  return Response.json({ ok: true });
}
