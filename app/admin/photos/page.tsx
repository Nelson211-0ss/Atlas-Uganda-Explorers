'use client';
import { useState } from 'react';
import { Upload } from '@/components/admin/editor';
import { useAct } from '@/components/admin/gate';
import { db, loadPackages, loadPhotos, must, refreshSite, removeFiles, thumb, uploadPhoto, useLoad } from '@/lib/admin';
import { sitePhotos } from '@/lib/site';
import type { Photo } from '@/lib/types';

export default function PhotosPage() {
  const { act, busy } = useAct(), [open, setOpen] = useState<string>();
  const { data, error, reload } = useLoad(async () => { const [photos, packages] = await Promise.all([loadPhotos(), loadPackages()]); return { photos: Object.values(photos), packages }; });
  const used = (p: Photo) => [...(data?.packages ?? []).filter((x) => x.photos.includes(p.id)).map((x) => x.card_title), ...(sitePhotos.includes(p.id) ? ['Page layouts'] : [])];
  const p = data?.photos.find((x) => x.id === open);
  return <>
    <div className="top"><div><h1>Photos</h1><p>Every picture the website can use. Choose one to describe it, set what stays in view, or replace it.</p></div>
      <Upload busy={busy} files={(files) => act(async () => { try { for (const f of files) await uploadPhoto(f); } finally { await reload(); } }, files.length === 1 ? 'Photo uploaded.' : `${files.length} photos uploaded.`)} /></div>
    {error && <p className="err">{error}</p>}{!data && !error && <p className="wait" role="status">Loading photos…</p>}
    <div className="lib">{data?.photos.map((x) => <button key={x.id} onClick={() => setOpen(x.id)}><img src={thumb(x)} alt={x.alt || x.id} loading="lazy" style={{ objectPosition: x.focus }} /><span>{!x.alt ? 'Needs a description' : used(x).length ? '' : 'Not used'}</span></button>)}</div>
    {p && <Details key={p.id + p.path} p={p} used={used(p)} busy={busy} act={act} reload={reload} close={() => setOpen(undefined)} />}
  </>;
}

function Details({ p, used, busy, act, reload, close }: { p: Photo; used: string[]; busy: boolean; act: ReturnType<typeof useAct>['act']; reload: () => Promise<void>; close: () => void }) {
  const [alt, setAlt] = useState(p.alt), [focus, setFocus] = useState(p.focus), [x, y] = focus.split(' ').map(parseFloat);
  return <dialog className="picker details" ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={close} aria-label="Photo details">
    <div><div className="focus" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setFocus(`${Math.round(((e.clientX - r.left) / r.width) * 100)}% ${Math.round(((e.clientY - r.top) / r.height) * 100)}%`); }}><img src={`${p.path}-${p.widths[Math.min(1, p.widths.length - 1)]}.${p.ext}`} alt={alt} /><i style={{ left: `${x}%`, top: `${y}%` }} /></div><small>Tap the most important part of the picture. It stays in view when the picture is cropped.</small></div>
    <form onSubmit={(e) => { e.preventDefault(); act(async () => { await must(db.from('photos').update({ alt: alt.trim(), focus }).eq('id', p.id).select('id').single()); await reload(); await refreshSite(); close(); }, 'Photo saved.'); }}>
      <h2>Photo</h2><label>Describe what the picture shows<textarea rows={3} value={alt} required maxLength={200} onChange={(e) => setAlt(e.target.value)} /><small>Read aloud to blind visitors and used by search engines.</small></label>
      <div className="pair"><label>Keep in view, across (%)<input type="number" min={0} max={100} value={x} onChange={(e) => setFocus(`${Math.min(100, Math.max(0, Math.round(+e.target.value)))}% ${y}%`)} /></label><label>Down (%)<input type="number" min={0} max={100} value={y} onChange={(e) => setFocus(`${x}% ${Math.min(100, Math.max(0, Math.round(+e.target.value)))}%`)} /></label></div>
      <p className="quiet">{used.length ? `Used in: ${used.join(', ')}.` : 'Not used on the website.'}</p>
      <div className="acts"><button className="b main" disabled={busy}>Save</button><button type="button" className="b" onClick={close}>Close</button>
        <Upload one busy={busy} text="Replace picture" files={([f]) => act(async () => { await uploadPhoto(f, p); await reload(); await refreshSite(); }, 'Picture replaced everywhere it is used.')} />
        {!used.length && <button type="button" className="b danger" disabled={busy} onClick={() => { if (confirm('Delete this photo? This cannot be undone.')) act(async () => { await must(db.from('photos').delete().eq('id', p.id).select('id').single()); await removeFiles(p); close(); await reload(); await refreshSite(); }, 'Photo deleted.'); }}>Delete</button>}</div>
    </form>
  </dialog>;
}
