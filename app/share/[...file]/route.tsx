import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { getContent } from '@/lib/data';
import { biggest, shareCards, shareFile, sharePage } from '@/lib/share';
import type { Photo } from '@/lib/types';

// Draws the share picture of each page. Made with the site, and again when the dashboard saves a change.
export const dynamic = 'force-static';
export const revalidate = 3600;
export const generateStaticParams = async () => Object.keys(shareCards((await getContent()).packages)).map((path) => ({ file: shareFile(path).split('/') }));

const W = 1200, H = 630, PANEL = 520;
const tones = { brown: ['#3a211d', '#fff', '#ffc24d'], sky: ['#39c6f3', '#3a211d', '#3a211d'], orange: ['#f28a33', '#3a211d', '#3a211d'] } as const;
const asset = (name: string) => readFile(join(process.cwd(), 'assets/share', name));

async function original(photo: Photo) {
  const src = biggest(photo);
  if (!src.startsWith('http')) return readFile(join(process.cwd(), 'public/images', src.replace('/images/', '')));
  const res = await fetch(src);
  if (!res.ok) throw new Error(`Could not read ${src}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

// Fills the space and keeps the photo's focus point, as the site does
async function cropped(photo: Photo, width: number, height: number) {
  const img = sharp(await original(photo)).rotate(), { width: w, height: h } = (await img.toBuffer({ resolveWithObject: true })).info;
  const scale = Math.max(width / w, height / h), rw = Math.max(width, Math.round(w * scale)), rh = Math.max(height, Math.round(h * scale));
  const [fx = 50, fy = 50] = photo.focus.split(' ').map(parseFloat);
  return img.resize(rw, rh).extract({ left: Math.round((rw - width) * fx / 100), top: Math.round((rh - height) * fy / 100), width, height }).toBuffer();
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const { packages, photos } = await getContent(), card = shareCards(packages)[sharePage((await params).file.join('/'))];
  if (!card) return new Response('Not found', { status: 404 });
  const [display, body, logo] = await Promise.all([asset('sansita-800.ttf'), asset('hanken-grotesk-600.ttf'), asset('logo.png')]);
  const photo = card.photo ? photos[card.photo] : undefined, [back, text, accent] = tones[photo ? 'brown' : card.tone], long = card.title.length;
  const size = photo ? (long > 28 || /\S{13}/.test(card.title) ? 58 : long > 22 ? 66 : 76) : 104;
  const panel = new ImageResponse(
    <div style={{ width: photo ? PANEL : W, height: H, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: back, color: text, padding: photo ? '48px 40px 44px 48px' : '56px 64px', fontFamily: 'Hanken' }}>
      <div style={{ display: 'flex', alignSelf: 'flex-start', background: '#fff', borderRadius: 16, padding: '14px 20px' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${logo.toString('base64')}`} width={238} height={85} alt="" />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: photo ? 27 : 32, color: accent, marginBottom: 14 }}>{card.label}</div>
        <div style={{ fontFamily: 'Sansita', fontSize: size, lineHeight: 1.04, textWrap: 'balance', maxWidth: photo ? 432 : 980 }}>{card.title}</div>
      </div>
      <div style={{ fontSize: photo ? 25 : 30 }}>atlasugandaexplorers.com</div>
    </div>,
    { width: photo ? PANEL : W, height: H, fonts: [{ name: 'Sansita', data: display, weight: 800 }, { name: 'Hanken', data: body, weight: 600 }] });
  const left = Buffer.from(await panel.arrayBuffer());
  const jpg = await sharp({ create: { width: W, height: H, channels: 3, background: back } })
    .composite([...(photo ? [{ input: await cropped(photo, W - PANEL, H), left: PANEL, top: 0 }] : []), { input: left, left: 0, top: 0 }])
    .jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
}
