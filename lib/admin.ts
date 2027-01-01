'use client';
import { createClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';
import { supabaseKey, supabaseUrl } from './supabase-config';
import type { Package, Photo, Photos } from './types';

export const db = createClient(supabaseUrl, supabaseKey);

// Every read and write runs as the signed-in person. The database decides what they may do.
export async function must<T>(q: PromiseLike<{ data: T; error: { message: string } | null }>) {
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return data as NonNullable<T>;
}

export function useLoad<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T>(), [error, setError] = useState('');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, deps);
  const reload = useCallback(() => run().then((d) => { setData(d); setError(''); }, (e: Error) => setError(e.message)), [run]);
  useEffect(() => {
    let live = true;
    run().then((d) => { if (live) { setData(d); setError(''); } }, (e: Error) => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [run]);
  return { data, error, reload, setData };
}

/** Updates the public pages after a change. */
export async function refreshSite() {
  const { data } = await db.auth.getSession();
  const res = await fetch('/api/refresh', { method: 'POST', headers: { Authorization: `Bearer ${data.session?.access_token}` } });
  if (!res.ok) throw new Error('Saved, but the website did not refresh. It will catch up within an hour.');
}

export const loadPackages = async () => (await must(db.from('packages').select('*').order('position'))).map((p) => ({ ...p, price: Number(p.price) })) as Package[];
export const loadPhotos = async (): Promise<Photos> => Object.fromEntries((await must(db.from('photos').select('*').order('created_at', { ascending: false }).order('id')) as Photo[]).map((p) => [p.id, p]));
export const thumb = (p: Photo) => `${p.path}-${p.widths[0]}.${p.ext}`;
export const slugify = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

const blob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('This picture could not be prepared.'))), type, q));
const draw = (bmp: ImageBitmap, w: number, h: number, focus: number[]) => {
  const c = document.createElement('canvas'), scale = Math.max(w / bmp.width, h / bmp.height), sw = w / scale, sh = h / scale;
  c.width = w; c.height = h;
  const x = c.getContext('2d')!;
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high';
  x.drawImage(bmp, (bmp.width - sw) * focus[0], (bmp.height - sh) * focus[1], sw, sh, 0, 0, w, h);
  return c;
};

// Makes the sizes the website needs in the browser. Redrawing also removes the location that phones store in photos.
export async function uploadPhoto(file: File, replace?: Photo): Promise<Photo> {
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch { throw new Error(`${file.name} could not be opened. Use a JPG, PNG or WebP picture. iPhone HEIC photos need to be saved as JPG first.`); }
  if (bmp.width < 480) throw new Error(`${file.name} is too small. Use a picture at least 480 pixels wide.`);
  const tag = crypto.randomUUID().slice(0, 6), id = replace?.id ?? `${slugify(file.name.replace(/\.\w+$/, '')) || 'photo'}-${tag}`, name = replace ? `${id}-${tag}` : id;
  const widths = [...new Set([480, 960, 1600].map((w) => Math.min(w, bmp.width)))];
  const made = await Promise.all(widths.map(async (w) => blob(draw(bmp, w, Math.round((w * bmp.height) / bmp.width), [0.5, 0.5]), 'image/webp', 0.8)));
  // Safari cannot write WebP and hands back a PNG, so use JPEG there.
  const webp = made.every((b) => b.type === 'image/webp'), ext = webp ? 'webp' : 'jpg';
  const files = webp ? made : await Promise.all(widths.map((w) => blob(draw(bmp, w, Math.round((w * bmp.height) / bmp.width), [0.5, 0.5]), 'image/jpeg', 0.82)));
  const share = await blob(draw(bmp, 1200, 630, [0.5, 0.5]), 'image/jpeg', 0.82);
  const bucket = db.storage.from('photos'), put = (p: string, b: Blob) => must(bucket.upload(p, b, { contentType: b.type, cacheControl: '31536000' }));
  await Promise.all([...files.map((b, i) => put(`${name}-${widths[i]}.${ext}`, b)), put(`${name}-share.jpg`, share)]);
  const url = (p: string) => bucket.getPublicUrl(p).data.publicUrl;
  const row = { path: url(name), ext, widths, width: bmp.width, height: bmp.height, share_path: url(`${name}-share.jpg`), focus: '50% 50%' };
  const saved = replace ? await must(db.from('photos').update(row).eq('id', id).select().single()) : await must(db.from('photos').insert({ ...row, id, alt: '' }).select().single());
  if (replace) await removeFiles(replace);
  return saved as Photo;
}
export async function removeFiles(p: Photo) {
  const at = p.path.split('/object/public/photos/')[1];
  if (at) await must(db.storage.from('photos').remove([...p.widths.map((w) => `${at}-${w}.${p.ext}`), `${at}-share.jpg`]));
}
