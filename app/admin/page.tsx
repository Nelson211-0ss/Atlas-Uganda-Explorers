'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Trend, type Point } from '@/components/admin/chart';
import { db, must, useLoad } from '@/lib/admin';
import { usd } from '@/lib/format';

type Totals = Record<'visitors' | 'visits' | 'views' | 'whatsapp' | 'call' | 'email' | 'bookings' | 'bookers', number> & { bounce: number | null; seconds: number | null };
type Asked = { source: string | null; status: string; estimate: number | null };
type Row = { name: string; visitors: number; views: number };
type Stats = { now: number; since: string | null; current: Totals; previous: Totals; series: Point[]; trips: { slug: string; name: string; visitors: number; bookings: number }[] } & Record<'pages' | 'sources' | 'campaigns' | 'countries' | 'devices' | 'browsers' | 'systems', Row[]>;

const ranges = [[1, 'Today'], [7, '7 days'], [30, '30 days'], [90, '90 days'], [365, '12 months']] as const;
// Midnight in Kampala (three hours ahead of UTC all year) at the start of the period, as in site_stats
const since = (days: number) => { const d = new Date(Date.now() + 3 * 36e5); d.setUTCHours(0, 0, 0, 0); return new Date(+d - (days - 1) * 864e5 - 3 * 36e5).toISOString(); };
const won = (b: Asked) => b.status === 'confirmed' || b.status === 'completed';
const num = (n: number) => n.toLocaleString('en-US');
const time = (s: number | null) => (s === null ? 'None yet' : s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);
const regions = new Intl.DisplayNames('en', { type: 'region' });
const country = (c: string) => (c.length === 2 ? regions.of(c) ?? c : c);
const pages: Record<string, string> = { '/': 'Home', '/tours': 'Trips and prices', '/services': 'Services', '/about': 'About', '/faq': 'Questions', '/contact': 'Contact', '/privacy': 'Privacy' };

const Change = ({ now, was, ready }: { now: number; was: number; ready: boolean }) => {
  if (!ready || !was) return <span className="chg">No earlier period yet</span>;
  const p = Math.round(((now - was) / was) * 100);
  return <span className={`chg ${p > 0 ? 'up' : p < 0 ? 'down' : ''}`}>{p === 0 ? 'Same as' : `${p > 0 ? '▲' : '▼'} ${Math.abs(p)}% on`} the period before</span>;
};
const Ranked = ({ title, rows, empty = 'Nothing yet.', label = (s) => s }: { title: string; rows: Row[]; empty?: string; label?: (s: string) => string }) => {
  const max = Math.max(1, ...rows.map((r) => r.visitors));
  return <section className="panel rank"><h2>{title}</h2>{rows.length ? <ol aria-label={`${title}, by visitors`}>{rows.map((r) => <li key={r.name}><i style={{ width: `${(r.visitors / max) * 100}%` }} /><span>{label(r.name)}</span><b>{num(r.visitors)}</b></li>)}</ol> : <p className="quiet">{empty}</p>}</section>;
};

// Joins visitor numbers to the booking list, so you can see which sources bring guests and not only visits.
function Results({ sources, visitors, days, tick }: { sources: Row[]; visitors: number; days: number; tick: number }) {
  const { data, error } = useLoad(async () => (await must(db.from('bookings').select('source,status,estimate').gte('created_at', since(days)).order('created_at', { ascending: false }).limit(1000))) as Asked[], [days, tick]);
  const all = data ?? [], of = (name: string) => all.filter((b) => (b.source ?? 'Not known') === name);
  const names = [...new Set([...sources.map((s) => s.name), ...all.map((b) => b.source ?? 'Not known')])];
  const row = (name: string, people: number | undefined, bs: Asked[]) => <><td>{name}</td><td>{people === undefined ? '' : num(people)}</td><td>{num(bs.length)}</td><td>{num(bs.filter(won).length)}</td><td>{usd(bs.filter(won).reduce((t, b) => t + Number(b.estimate ?? 0), 0))}</td></>;
  return <section className="panel"><h2>Which visitors become guests</h2>{error ? <p className="err">{error}</p> : !data ? <p className="quiet" role="status">Loading…</p> : <>
    <div className="scroll"><table><thead><tr><th>Came from</th><th>Visitors</th><th>Booking requests</th><th>Confirmed</th><th>Confirmed value</th></tr></thead>
      <tbody>{names.map((n) => <tr key={n}>{row(n, sources.find((s) => s.name === n)?.visitors, of(n))}</tr>)}</tbody><tfoot><tr>{row('Everyone', visitors, all)}</tr></tfoot></table></div>
    <p className="quiet">A request counts as confirmed once you set it to Confirmed or Completed under <Link href="/admin/bookings">Bookings</Link>. The value is the website&apos;s estimate, not money received. People who only chat on WhatsApp are not in this table.</p></>}</section>;
}

export default function Overview() {
  const [days, setDays] = useState(30), [measure, setMeasure] = useState<'visitors' | 'views' | 'bookings'>('visitors');
  const { data: s, error, reload } = useLoad(async () => (await must(db.rpc('site_stats', { p_days: days }))) as Stats, [days]);
  useEffect(() => { const t = setInterval(() => { if (!document.hidden) reload(); }, 60000); return () => clearInterval(t); }, [reload]);
  const head = <div className="top"><div><h1>Overview</h1>{s && <p><span className={`dot${s.now ? ' live' : ''}`} /> {s.now === 0 ? 'Nobody is' : s.now === 1 ? '1 person is' : `${s.now} people are`} on the website right now</p>}</div>
    <div className="seg" role="group" aria-label="Period">{ranges.map(([d, t]) => <button key={d} aria-pressed={d === days} onClick={() => setDays(d)}>{t}</button>)}</div></div>;
  if (!s) return <>{head}{error ? <p className="err">{error}</p> : <p className="wait" role="status">Loading the numbers…</p>}</>;
  const c = s.current, p = s.previous, name = (path: string) => pages[path] ?? s.trips.find((t) => path === `/packages/${t.slug}`)?.name ?? path;
  const tiles = [['visitors', 'Visitors', c.visitors, p.visitors], ['views', 'Page views', c.views, p.views], ['bookings', 'Booking requests', c.bookings, p.bookings]] as const;
  const taps = c.whatsapp + c.call + c.email;
  return <>{head}{error && <p className="err">{error}</p>}
    <div className="tiles">{tiles.map(([k, t, n, was]) => <button key={k} className="panel tile" aria-pressed={measure === k} onClick={() => setMeasure(k)}><span>{t}</span><strong>{num(n)}</strong><Change now={n} was={was} ready={!!s.since} /></button>)}</div>
    <section className="panel"><h2>{tiles.find(([k]) => k === measure)![1]} {days === 1 ? 'by hour' : 'by day'}</h2><Trend points={s.series} measure={measure} label={tiles.find(([k]) => k === measure)![1]} /></section>
    <dl className="facts panel">
      <div><dt>Visits</dt><dd>{num(c.visits)}</dd></div>
      <div><dt>Time per visit</dt><dd>{time(c.seconds)}</dd></div>
      <div><dt>Left after one page</dt><dd>{c.bounce === null ? 'None yet' : `${c.bounce}%`}</dd></div>
      <div><dt>Visitors who asked to book</dt><dd>{c.visitors ? `${((c.bookers / c.visitors) * 100).toFixed(1)}%` : 'None yet'}</dd></div>
      <div><dt>Contact taps</dt><dd>{num(taps)}</dd><small>WhatsApp {c.whatsapp}, calls {c.call}, email {c.email}</small></div>
    </dl>
    <Results sources={s.sources} visitors={c.visitors} days={days} tick={c.bookings} />
    <section className="panel"><h2>Trips</h2><div className="scroll"><table><thead><tr><th>Trip</th><th>Visitors</th><th>Booking requests</th></tr></thead><tbody>{s.trips.map((t) => <tr key={t.slug}><td><Link href={`/admin/packages/${t.slug}`}>{t.name}</Link></td><td>{num(t.visitors)}</td><td>{num(t.bookings)}</td></tr>)}</tbody></table></div></section>
    <div className="grid2">
      <Ranked title="Countries" rows={s.countries} label={country} />
      <Ranked title="Most visited pages" rows={s.pages} label={name} />
      <Ranked title="Devices" rows={s.devices} />
      <Ranked title="Browsers" rows={s.browsers} />
      <Ranked title="Systems" rows={s.systems} />
      {s.campaigns.length > 0 && <Ranked title="Campaign links" rows={s.campaigns} />}
    </div>
    <p className="quiet">Times are in Kampala. Someone who comes back on another day counts as a new visitor, because the website recognises nobody from one day to the next. Search engine robots and browsers that have opened this dashboard are left out.</p>
  </>;
}
