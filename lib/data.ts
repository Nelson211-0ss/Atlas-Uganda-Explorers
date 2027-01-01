import { cache } from 'react';
import type { Package, Photo, Photos } from './types';
import { supabaseKey, supabaseUrl } from './supabase-config';

// Pages are built ahead of time and refreshed when the dashboard saves a change, or after an hour at the latest.
async function read<T>(query: string): Promise<T> {
  const res = await fetch(`${supabaseUrl}/rest/v1/${query}`, { headers: { apikey: supabaseKey }, cache: 'force-cache', next: { revalidate: 3600, tags: ['content'] } });
  if (!res.ok) throw new Error(`Could not read ${query.split('?')[0]}: ${res.status}`);
  return res.json();
}

export const getContent = cache(async () => {
  const [packages, rows] = await Promise.all([
    read<Package[]>('packages?select=*&published=is.true&order=position,slug'),
    read<Photo[]>('photos?select=*'),
  ]);
  const photos: Photos = Object.fromEntries(rows.map((p) => [p.id, p]));
  // A photo removed from the library simply drops out of its packages.
  for (const p of packages) { p.price = Number(p.price); p.photos = p.photos.filter((id) => photos[id]); }
  return { packages, photos };
});
