'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAct } from '@/components/admin/gate';
import { db, loadPackages, loadPhotos, must, refreshSite, thumb, useLoad } from '@/lib/admin';
import { priceText } from '@/lib/format';
import type { Package } from '@/lib/types';

export default function Packages() {
  const [by, setBy] = useState<'position' | 'home_position'>('position'), { act, busy } = useAct();
  const { data, error, setData } = useLoad(async () => { const [packages, photos] = await Promise.all([loadPackages(), loadPhotos()]); return { packages, photos }; });
  const rows = [...(data?.packages ?? [])].sort((a, b) => a[by] - b[by]);
  const put = (packages: Package[]) => setData((d) => d && { ...d, packages });
  const move = (i: number, to: number) => act(async () => {
    const next = [...rows]; next.splice(to, 0, ...next.splice(i, 1));
    const renumbered = next.map((p, n) => ({ ...p, [by]: (n + 1) * 10 })), old = new Map(rows.map((p) => [p.slug, p[by]]));
    put(renumbered);
    try { await Promise.all(renumbered.filter((p) => p[by] !== old.get(p.slug)).map((p) => must(db.from('packages').update({ [by]: p[by] }).eq('slug', p.slug).select('slug').single()))); }
    catch (e) { put(rows); throw e; }
    await refreshSite();
  });
  const publish = (p: Package) => act(async () => {
    await must(db.from('packages').update({ published: !p.published }).eq('slug', p.slug).select('slug').single());
    put(rows.map((x) => (x.slug === p.slug ? { ...x, published: !p.published } : x)));
    await refreshSite();
  }, p.published ? 'Hidden from the website.' : 'Now on the website.');
  return <>
    <div className="top"><div><h1>Packages</h1><p>Changes appear on the website as soon as you save.</p></div><Link className="b main" href="/admin/packages/new">Add a package</Link></div>
    <div className="tools"><div className="seg" role="group" aria-label="Order shown"><button aria-pressed={by === 'position'} onClick={() => setBy('position')}>Order on the trips page</button><button aria-pressed={by === 'home_position'} onClick={() => setBy('home_position')}>Order on the home page</button></div></div>
    {error && <p className="err">{error}</p>}{!data && !error && <p className="wait" role="status">Loading packages…</p>}
    <ol className="pkgs">{rows.map((p, i) => {
      const pic = data!.photos[p.photos[0]];
      return <li key={p.slug} className="panel">
        {pic ? <img src={thumb(pic)} alt="" style={{ objectPosition: pic.focus }} /> : <span className={`nopic ${p.tile_tone}`}>No photo</span>}
        <div className="what"><Link href={`/admin/packages/${p.slug}`}>{p.card_title}</Link><small>{priceText(p)}{p.unit === 'booking' && ' per booking'}</small></div>
        <span className={`tag ${p.published ? 'confirmed' : 'cancelled'}`}>{p.published ? 'On the website' : 'Hidden'}</span>
        <div className="acts"><button className="b" disabled={busy || i === 0} aria-label={`Move ${p.card_title} up`} onClick={() => move(i, i - 1)}>↑</button><button className="b" disabled={busy || i === rows.length - 1} aria-label={`Move ${p.card_title} down`} onClick={() => move(i, i + 1)}>↓</button>
          <button className="b" disabled={busy} onClick={() => publish(p)}>{p.published ? 'Hide' : 'Show'}</button><Link className="b" href={`/admin/packages/${p.slug}`}>Edit</Link></div>
      </li>;
    })}</ol>
  </>;
}
