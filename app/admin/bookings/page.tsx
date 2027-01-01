'use client';
import { useMemo, useState } from 'react';
import { useAct } from '@/components/admin/gate';
import { db, must, useLoad } from '@/lib/admin';
import { usd } from '@/lib/format';

type Booking = { id: number; reference: string; created_at: string; kind: string; interest: string; customer_name: string; contact: string; trip_date: string | null; people: number | null; estimate: number | null; message: string; channel: string; country: string | null; source: string | null; status: string; notes: string };
const states = [['new', 'New'], ['contacted', 'Contacted'], ['confirmed', 'Confirmed'], ['completed', 'Completed'], ['cancelled', 'Cancelled']];
const day = (d: string) => new Date(d + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const when = (d: string) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Kampala' });
const size = 200;

const reply = (b: Booking) => {
  const hi = `Hello ${b.customer_name}, thank you for your request ${b.reference} for ${b.interest}.`;
  if (b.contact.includes('@')) return { href: `mailto:${encodeURIComponent(b.contact).replace('%40', '@')}?subject=${encodeURIComponent(`Your trip request ${b.reference}`)}&body=${encodeURIComponent(hi)}`, text: 'Reply by email' };
  let n = b.contact.replace(/\D/g, '');
  if (!b.contact.trim().startsWith('+')) n = n.replace(/^00/, '').replace(/^0(?=\d{9}$)/, '256');
  return n.length >= 9 ? { href: `https://wa.me/${n}?text=${encodeURIComponent(hi)}`, text: 'Reply on WhatsApp' } : null;
};
// A leading = + - or @ would run as a formula when the file opens in Excel.
const cell = (v: unknown) => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };

export default function Bookings() {
  const { act, busy } = useAct(), [status, setStatus] = useState(''), [find, setFind] = useState(''), [open, setOpen] = useState<number>(), [pages, setPages] = useState(1);
  const { data, error, setData } = useLoad(async () => (await must(db.from('bookings').select('*').order('created_at', { ascending: false }).limit(pages * size))) as Booking[], [pages]);
  const shown = useMemo(() => (data ?? []).filter((b) => (!status || b.status === status) && (!find || `${b.reference} ${b.customer_name} ${b.contact} ${b.interest}`.toLowerCase().includes(find.toLowerCase()))), [data, status, find]);
  const change = (b: Booking, next: Partial<Booking>, done: string) => act(async () => {
    await must(db.from('bookings').update(next).eq('id', b.id).select('id').single());
    setData((d) => d?.map((x) => (x.id === b.id ? { ...x, ...next } : x)));
    dispatchEvent(new Event('bookings-changed'));
  }, done);
  const save = () => {
    const rows = [['Reference', 'Received', 'Status', 'Name', 'Contact', 'Interest', 'Date', 'People', 'Estimate USD', 'Message', 'Notes', 'Country', 'Source'], ...shown.map((b) => [b.reference, b.created_at, b.status, b.customer_name, b.contact, b.interest, b.trip_date, b.people, b.estimate, b.message, b.notes, b.country, b.source])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = `bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return <>
    <div className="top"><div><h1>Bookings</h1><p>Requests sent from the website. The customer also gets a WhatsApp or email message to send you.</p></div><button className="b" disabled={!shown.length} onClick={save}>Download as a spreadsheet</button></div>
    <div className="tools"><div className="seg" role="group" aria-label="Status">{[['', 'All'], ...states].map(([v, t]) => <button key={v} aria-pressed={v === status} onClick={() => setStatus(v)}>{t}{data && <small>{v ? data.filter((b) => b.status === v).length : data.length}</small>}</button>)}</div>
      <input type="search" aria-label="Search bookings" placeholder="Search name, contact or reference" value={find} onChange={(e) => setFind(e.target.value)} /></div>
    {error && <p className="err">{error}</p>}
    {!data && !error && <p className="wait" role="status">Loading bookings…</p>}
    {data && !shown.length && <p className="panel quiet">{data.length ? 'No booking matches.' : 'No requests yet. New ones appear here as soon as someone sends the booking form.'}</p>}
    <ul className="books">{shown.map((b) => {
      const r = reply(b), on = open === b.id;
      return <li key={b.id} className="panel">
        <button className="sum" aria-expanded={on} onClick={() => setOpen(on ? undefined : b.id)}>
          <span className={`tag ${b.status}`}>{states.find(([v]) => v === b.status)?.[1]}</span>
          <span><b>{b.customer_name}</b><small>{b.interest}</small></span>
          <span>{b.trip_date ? day(b.trip_date) : 'No date yet'}<small>{b.people ? `${b.people} ${b.people === 1 ? 'person' : 'people'}` : 'Group size not given'}</small></span>
          <span>{b.estimate ? usd(Number(b.estimate)) : ''}<small>{when(b.created_at)}</small></span>
        </button>
        {on && <div className="detail">
          <dl><div><dt>Contact</dt><dd>{b.contact}</dd></div><div><dt>Reference</dt><dd>{b.reference}</dd></div><div><dt>Sent by</dt><dd>{b.channel === 'email' ? 'Email' : 'WhatsApp'}</dd></div><div><dt>Found us through</dt><dd>{b.source ?? 'Not known'}</dd></div></dl>
          {b.message && <p className="msg">{b.message}</p>}
          <label>Status<select value={b.status} disabled={busy} onChange={(e) => change(b, { status: e.target.value }, 'Status saved.')}>{states.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
          <form onSubmit={(e) => { e.preventDefault(); change(b, { notes: String(new FormData(e.currentTarget).get('notes')) }, 'Notes saved.'); }}><label>Notes for the team<textarea name="notes" rows={3} defaultValue={b.notes} /></label><button className="b" disabled={busy}>Save notes</button></form>
          <div className="acts">{r && <a className="b main" href={r.href} target="_blank" rel="noopener noreferrer">{r.text}</a>}
            <button className="b danger" disabled={busy} onClick={() => { if (confirm(`Delete the request from ${b.customer_name}? This cannot be undone.`)) act(async () => { await must(db.from('bookings').delete().eq('id', b.id).select('id').single()); setData((d) => d?.filter((x) => x.id !== b.id)); dispatchEvent(new Event('bookings-changed')); }, 'Request deleted.'); }}>Delete</button></div>
        </div>}
      </li>;
    })}</ul>
    {data?.length === pages * size && <button className="b" onClick={() => setPages(pages + 1)}>Show older requests</button>}
  </>;
}
