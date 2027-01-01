'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { db, loadPackages, loadPhotos, must, refreshSite, slugify, thumb, uploadPhoto, useLoad } from '@/lib/admin';
import { categories } from '@/lib/site';
import type { Extra, Package, Photos } from '@/lib/types';
import { useAct } from './gate';

const blank: Package = { slug: '', name: '', card_title: '', category: 'nature', price: 0, unit: 'person', group_size: null, min_guests: null, min_rule: 'required', label: 'Included', intro: '', about: '', items: [], note: '', extra: null, who: ['solo', 'friends', 'family'], transport: false, photos: [], tile_words: '', tile_tone: 'orange', published: false, position: 1000, home_position: 1000 };
const whos = [['solo', 'People alone or as two'], ['friends', 'Friends'], ['family', 'Families'], ['company', 'Companies']];
const lines = (t: string) => t.split('\n').map((x) => x.trim()).filter((x, i, all) => x && all.indexOf(x) === i);

export function Editor({ slug }: { slug: string }) {
  const isNew = slug === 'new', router = useRouter(), { act, busy } = useAct();
  const { data, error, setData } = useLoad(async () => {
    const [packages, photos] = await Promise.all([loadPackages(), loadPhotos()]);
    const found = packages.find((p) => p.slug === slug);
    if (!isNew && !found) throw new Error('This package does not exist any more.');
    const last = (k: 'position' | 'home_position') => Math.max(0, ...packages.map((p) => p[k])) + 10;
    return { photos, start: found ?? { ...blank, position: last('position'), home_position: last('home_position') } };
  });
  const [p, setP] = useState<Package>(), [items, setItems] = useState(''), [extraItems, setExtraItems] = useState(''), [dirty, setDirty] = useState(false), [pick, setPick] = useState(false);
  useEffect(() => { if (data && !p) { setP(data.start); setItems(data.start.items.join('\n')); setExtraItems(data.start.extra?.items.join('\n') ?? ''); } }, [data, p]);
  useEffect(() => {
    if (!dirty) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', stay);
    return () => removeEventListener('beforeunload', stay);
  }, [dirty]);
  if (!p || !data) return error ? <p className="err">{error}</p> : <p className="wait" role="status">Loading the package…</p>;
  const set = (next: Partial<Package>) => { setP({ ...p, ...next }); setDirty(true); };
  const extra = (next: Partial<Extra>) => set({ extra: { ...(p.extra ?? { title: '', text: '', items: [] }), ...next } });
  const text = (k: 'name' | 'card_title' | 'intro' | 'about' | 'note' | 'label' | 'tile_words') => ({ value: p[k], onChange: (e: { target: { value: string } }) => set({ [k]: e.target.value }) });
  const whole = (v: string) => (v === '' ? null : Math.max(1, Math.floor(+v)));

  const save = (published = p.published) => act(async () => {
    const ex = p.extra && { title: p.extra.title.trim(), text: p.extra.text.trim(), items: lines(extraItems) };
    const row: Package = { ...p, published, slug: isNew ? slugify(p.name) : p.slug, name: p.name.trim(), card_title: p.card_title.trim(), label: p.label.trim() || 'Included', intro: p.intro.trim(), about: p.about.trim(), note: p.note.trim(), tile_words: p.tile_words.trim(),
      items: lines(items), extra: ex && ex.title && ex.items.length ? ex : null, group_size: p.unit === 'group' ? p.group_size : null };
    const { updated_at: _, ...values } = row as Package & { updated_at?: string };
    if (isNew) {
      if (['new', ''].includes(row.slug)) throw new Error('Give the package a longer name.');
      const { error: no } = await db.from('packages').insert(values);
      if (no) throw new Error(no.code === '23505' ? 'A package with this name already exists.' : no.message);
    } else await must(db.from('packages').update(values).eq('slug', slug).select('slug').single());
    setDirty(false); setP(row);
    await refreshSite();
    if (isNew) router.replace(`/admin/packages/${row.slug}`);
  }, published ? 'Saved. The website is up to date.' : 'Saved. This package is hidden from the website.');

  return <form onSubmit={(e) => { e.preventDefault(); save(); }}>
    <div className="top sticky"><div><Link href="/admin/packages" onClick={(e) => { if (dirty && !confirm('Leave without saving your changes?')) e.preventDefault(); }}>← All packages</Link><h1>{isNew ? 'New package' : p.card_title || 'Package'}</h1></div>
      <div className="acts">{!isNew && p.published && <a className="b" href={`/packages/${slug}`} target="_blank">View page</a>}<button className="b main" disabled={busy || (!dirty && !isNew)}>{busy ? 'Saving…' : dirty || isNew ? 'Save' : 'Saved'}</button></div></div>
    <div className="edit">
      <section className="panel"><h2>Photos</h2><p className="quiet">Up to four. The first one is the main photo and appears on the trip card.</p>
        <PackagePhotos ids={p.photos} photos={data.photos} onPick={() => setPick(true)} change={(photos) => set({ photos })} />
        {!p.photos.length && <div className="pair"><label>Words shown instead of a photo<input {...text('tile_words')} maxLength={90} placeholder={p.card_title} /></label><label>Colour<select value={p.tile_tone} onChange={(e) => set({ tile_tone: e.target.value as Package['tile_tone'] })}><option value="orange">Orange</option><option value="sky">Sky blue</option><option value="brown">Brown</option></select></label></div>}
      </section>
      <section className="panel"><h2>Name and price</h2>
        <label>Full name<input {...text('name')} required minLength={3} maxLength={120} />{!isNew && <small>The web address stays /packages/{slug}</small>}</label>
        <label>Short name for cards and menus<input {...text('card_title')} required minLength={3} maxLength={80} /></label>
        <div className="pair"><label>Price in US dollars<input type="number" min={0} step="0.01" required value={p.price || ''} onChange={(e) => set({ price: +e.target.value })} /></label>
          <label>The price is<select value={p.unit} onChange={(e) => set({ unit: e.target.value as Package['unit'] })}><option value="person">per person</option><option value="family">per family</option><option value="group">per group</option><option value="booking">per booking, size agreed in the quote</option></select></label>
          {p.unit === 'group' && <label>People in a group<input type="number" min={1} required value={p.group_size ?? ''} onChange={(e) => set({ group_size: whole(e.target.value) })} /></label>}</div>
        <div className="pair"><label>Smallest group, if any<input type="number" min={1} value={p.min_guests ?? ''} onChange={(e) => set({ min_guests: whole(e.target.value) })} /></label>
          {p.min_guests && <label>Smaller groups<select value={p.min_rule} onChange={(e) => set({ min_rule: e.target.value as Package['min_rule'] })}><option value="required">cannot book</option><option value="pay_minimum">can book but pay for the smallest group</option><option value="recommended">can book, this is only advice</option></select></label>}</div>
      </section>
      <section className="panel"><h2>Description</h2>
        <label>One-sentence summary<textarea rows={2} {...text('intro')} required maxLength={200} /><small>Also shown in search results. {p.intro.length} of 200 letters</small></label>
        <label>About the trip<textarea rows={5} {...text('about')} maxLength={2000} /></label>
        <label>Heading for the list<select {...text('label')}>{[...new Set(['Included', 'Highlights', 'What to expect', p.label])].map((l) => <option key={l}>{l}</option>)}</select></label>
        <label>The list, one item on each line<textarea rows={8} value={items} onChange={(e) => { setItems(e.target.value); setDirty(true); }} /><small>Name a stop such as Busowoko Falls or Source of the Nile and the trip also appears at that stop on the home page.</small></label>
        <label>Good to know<textarea rows={2} {...text('note')} maxLength={500} /></label>
      </section>
      <section className="panel"><h2>Finding this trip</h2>
        <label>Type of trip<select value={p.category} onChange={(e) => set({ category: e.target.value as Package['category'] })}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <fieldset><legend>Good for</legend>{whos.map(([v, t]) => <label key={v} className="tick"><input type="checkbox" checked={p.who.includes(v)} onChange={(e) => set({ who: whos.map(([x]) => x).filter((x) => (x === v ? e.target.checked : p.who.includes(x))) })} />{t}</label>)}</fieldset>
        <label className="tick"><input type="checkbox" checked={p.transport} onChange={(e) => set({ transport: e.target.checked })} />Transport is included in the price</label>
      </section>
      <section className="panel"><h2>Extra list</h2>{p.extra ? <><label>Heading<input value={p.extra.title} onChange={(e) => extra({ title: e.target.value })} maxLength={80} /></label><label>Text above the list<input value={p.extra.text} onChange={(e) => extra({ text: e.target.value })} maxLength={300} /></label><label>One item on each line<textarea rows={5} value={extraItems} onChange={(e) => { setExtraItems(e.target.value); setDirty(true); }} /></label><button type="button" className="b" onClick={() => { set({ extra: null }); setExtraItems(''); }}>Remove this list</button></> : <><p className="quiet">For choices that are not fixed parts of the trip, such as places a guide can take people.</p><button type="button" className="b" onClick={() => extra({})}>Add an extra list</button></>}</section>
      <section className="panel"><h2>On the website</h2><label className="tick"><input type="checkbox" checked={p.published} onChange={(e) => set({ published: e.target.checked })} />Show this package to visitors</label>
        {!isNew && <button type="button" className="b danger" disabled={busy} onClick={async () => { if (confirm(`Delete ${p.card_title}? Its page will stop working. To take it off the website for now, hide it instead.`) && await act(async () => { await must(db.from('packages').delete().eq('slug', slug).select('slug').single()); setDirty(false); await refreshSite(); }, 'Package deleted.')) router.replace('/admin/packages'); }}>Delete this package</button>}</section>
    </div>
    {pick && <Picker photos={data.photos} chosen={p.photos} close={() => setPick(false)} add={(ids, all) => { setData((d) => d && { ...d, photos: all }); set({ photos: [...p.photos, ...ids].slice(0, 4) }); setPick(false); }} />}
  </form>;
}

function PackagePhotos({ ids, photos, change, onPick }: { ids: string[]; photos: Photos; change: (ids: string[]) => void; onPick: () => void }) {
  const swap = (i: number, j: number) => { const n = [...ids]; [n[i], n[j]] = [n[j], n[i]]; change(n); };
  return <ul className="pics">{ids.map((id, i) => <li key={id}>{photos[id] ? <img src={thumb(photos[id])} alt={photos[id].alt || 'Photo without a description'} style={{ objectPosition: photos[id].focus }} /> : <span className="nopic">Photo deleted</span>}{i === 0 && <em>Main</em>}
    <div className="acts"><button type="button" className="b" disabled={!i} aria-label="Move earlier" onClick={() => swap(i, i - 1)}>←</button><button type="button" className="b" disabled={i === ids.length - 1} aria-label="Move later" onClick={() => swap(i, i + 1)}>→</button><button type="button" className="b" onClick={() => change(ids.filter((x) => x !== id))}>Remove</button></div></li>)}
    {ids.length < 4 && <li><button type="button" className="addpic" onClick={onPick}>Add a photo</button></li>}</ul>;
}

function Picker({ photos: start, chosen, add, close }: { photos: Photos; chosen: string[]; add: (ids: string[], all: Photos) => void; close: () => void }) {
  const [photos, setPhotos] = useState(start), [on, setOn] = useState<string[]>([]), { act, busy } = useAct(), room = 4 - chosen.length;
  return <dialog className="picker" ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={close} aria-label="Choose photos">
    <div className="top"><div><h2>Choose photos</h2><p>{room} {room === 1 ? 'space' : 'spaces'} left on this trip</p></div><div className="acts"><Upload busy={busy} files={(files) => act(async () => {
      for (const f of files) { const p = await uploadPhoto(f); setPhotos((all) => ({ [p.id]: p, ...all })); setOn((ids) => (ids.length < room ? [...ids, p.id] : ids)); }
    }, 'Uploaded. Add a description to each new photo under Photos.')} /><button type="button" className="b" onClick={close}>Cancel</button><button type="button" className="b main" disabled={!on.length || busy} onClick={() => add(on, photos)}>Add {on.length || ''}</button></div></div>
    <div className="lib">{Object.values(photos).filter((p) => !chosen.includes(p.id)).map((p) => <button type="button" key={p.id} aria-pressed={on.includes(p.id)} disabled={!on.includes(p.id) && on.length >= room} onClick={() => setOn(on.includes(p.id) ? on.filter((x) => x !== p.id) : [...on, p.id])}><img src={thumb(p)} alt={p.alt || p.id} loading="lazy" style={{ objectPosition: p.focus }} /></button>)}</div>
  </dialog>;
}

export function Upload({ files, busy, text = 'Upload photos', one = false }: { files: (f: File[]) => void; busy: boolean; text?: string; one?: boolean }) {
  return <label className={`b upload${busy ? ' off' : ''}`}>{busy ? 'Working…' : text}<input type="file" accept="image/*" multiple={!one} disabled={busy} onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ''; if (f.length) files(f); }} /></label>;
}
