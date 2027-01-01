'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { catOptions, whoOptions } from '@/lib/site';
import type { Package, Photos } from '@/lib/types';
import { Card, Icon, Pic } from './ui';

const sortOptions = [['', 'all as listed'], ['low', 'lowest price first'], ['high', 'highest price first']];
const Choice = ({ name, label, options, value, set }: { name: string; label: string; options: string[][]; value: string; set: (v: string) => void }) => <>
  <label htmlFor={`f-${name}`}>{label}</label>
  <span className="pick"><select id={`f-${name}`} name={name} value={value} onChange={(e) => set(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select><Icon n="down" /></span>
</>;

// The trip finder and cards. On the home page ("hero") the finder sits on the photo and its button jumps to the cards.
export function Trips({ packages, photos, hero, heading }: { packages: Package[]; photos: Photos; hero?: React.ReactNode; heading: string }) {
  const [f, setF] = useState({ who: '', cat: '', sort: '' });
  const first = useRef<HTMLFormElement>(null), cards = useRef<HTMLElement>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search), ok = (k: string, o: string[][]) => (o.some(([v]) => v === q.get(k)) ? q.get(k)! : '');
    setF({ who: ok('who', whoOptions), cat: ok('cat', catOptions), sort: hero ? '' : ok('sort', sortOptions) });
  }, [hero]);
  const change = (next: typeof f) => {
    setF(next);
    if (!hero) {
      const q = new URLSearchParams(Object.entries(next).filter(([, v]) => v)).toString();
      history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
    }
  };
  const on = !!(f.who || f.cat);
  const shown = packages.filter((p) => (!f.cat || p.category === f.cat) && (!f.who || p.who.includes(f.who)));
  if (f.sort) shown.sort((a, b) => (a.price - b.price) * (f.sort === 'low' ? 1 : -1));
  const n = shown.length, count = `${n} ${n === 1 ? 'trip' : 'trips'}`, all = packages.length;

  const finder = (
    <form ref={first} className="finder" action="/tours" method="get" onSubmit={(e) => { e.preventDefault(); cards.current?.scrollIntoView(); }}>
      <Choice name="who" label="I'm travelling" options={whoOptions} value={f.who} set={(who) => change({ ...f, who })} />
      <Choice name="cat" label="and I'd like" options={catOptions} value={f.cat} set={(cat) => change({ ...f, cat })} />
      {hero ? <button className="btn" type="submit">{n ? (on ? `Show ${count}` : 'Show trips') : 'See options'}</button>
        : <Choice name="sort" label="Show" options={sortOptions} value={f.sort} set={(sort) => change({ ...f, sort })} />}
    </form>
  );
  return <>
    {hero && <section className="hero">{hero}
      <div className="hero-pic"><Pic id="river-tubing" photos={photos} eager /><svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1440V34C1290 84 1130 12 940 30S610 92 420 62 130 14 0 52Z" /></svg></div>
      <div className="wrap">{finder}</div>
    </section>}
    <section className="band" id="trips" ref={cards}><div className="wrap">
      {!hero && finder}
      <div className="title"><h2>{heading}</h2><p><span role="status">{on ? `${count} ${n === 1 ? 'fits' : 'fit'}` : `All ${all} trips. Prices in US dollars.`}</span>{on && <> <button className="link" type="button" onClick={() => { change({ who: '', cat: '', sort: '' }); first.current?.querySelector('select')?.focus(); }}>Show all {all}</button></>}</p></div>
      <div className="cards">{shown.map((p) => <Card key={p.slug} p={p} photos={photos} intro={!hero} />)}
        {/* Fills the last row of the grid, whatever the number of trips */}
        {!on && <aside className="fill" style={{ '--four': 4 - (all % 4), '--three': 3 - (all % 3) } as React.CSSProperties}><h3>Planning something else?</h3><p>We plan trips around your dates, group and budget, in Jinja and across Uganda.</p><Link className="btn dark" href="/contact">Request a custom quote</Link></aside>}
      </div>
      {!n && <p className="lead">No listed trip fits both choices. We also plan custom days, so <Link href="/contact">tell us what you have in mind</Link>.</p>}
    </div></section>
  </>;
}
