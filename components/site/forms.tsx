'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { estimate, longDay, noteText, priceText, unitText, usd, wa } from '@/lib/format';
import { site } from '@/lib/site';
import { newReference, saveRequest, type Request } from '@/lib/track';
import type { Package } from '@/lib/types';
import { Icon } from './ui';

const useToday = () => {
  const [today, set] = useState('');
  useEffect(() => { const d = new Date(); set(new Date(+d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)); }, []);
  return today;
};

type Sent = { state: 'saving' | 'saved' | 'failed'; href: string; reference: string; channel: Request['channel'] } | null;
// The message opens straight away, because browsers block windows that open after a wait. Saving runs alongside it.
function useSend() {
  const [sent, setSent] = useState<Sent>(null);
  const send = (r: Omit<Request, 'reference'>, text: string) => {
    const reference = newReference(), body = `${text}\nReference: ${reference}`;
    const href = r.channel === 'email' ? `mailto:${site.email}?subject=${encodeURIComponent(`Trip request ${reference}: ${r.interest}`)}&body=${encodeURIComponent(body)}` : `https://wa.me/${site.phoneRaw}?text=${encodeURIComponent(body)}`;
    const now = { href, reference, channel: r.channel };
    setSent({ ...now, state: 'saving' });
    saveRequest({ ...r, reference }).then(() => setSent({ ...now, state: 'saved' }), () => setSent({ ...now, state: 'failed' }));
    if (r.channel === 'email') location.href = href; else window.open(href, '_blank', 'noopener');
  };
  return { sent, send };
}
function Result({ sent }: { sent: Sent }) {
  const box = useRef<HTMLDivElement>(null), done = !!sent && sent.state !== 'saving';
  // People come back from WhatsApp to this page, so make sure the answer is on screen.
  useEffect(() => { if (done) box.current?.scrollIntoView({ block: 'center' }); }, [done]);
  return <div role="status" className="result" ref={box}>{sent && sent.state !== 'saving' && <p>
    {sent.state === 'saved' ? <><b>Request received.</b> Your reference is {sent.reference}. Press send in {sent.channel === 'email' ? 'your email app' : 'WhatsApp'} too, so that we see it sooner.</> : <><b>We could not save your request here.</b> Please send the message so that it reaches us.</>}
    {' '}<a href={sent.href} target="_blank" rel="noopener">Open the {sent.channel === 'email' ? 'email' : 'WhatsApp message'} again</a>
  </p>}</div>;
}

const Person = ({ id }: { id: string }) => <>
  <div><label htmlFor={`${id}-name`}>Your name</label><input id={`${id}-name`} name="name" autoComplete="name" maxLength={120} required /></div>
  <div><label htmlFor={`${id}-contact`}>Phone or email</label><input id={`${id}-contact`} name="contact" autoComplete="tel" minLength={5} maxLength={160} required aria-describedby={`${id}-hint`} /><small className="fine" id={`${id}-hint`}>Start a phone number with your country code, like +44 or +256.</small></div>
</>;
const Privacy = () => <>We use your details only to answer your request. See <Link href="/privacy">how we handle them</Link>.</>;

// With a package it books that trip. With several it offers all of them.
export function BookForm({ packages }: { packages: Package[] }) {
  const one = packages.length === 1, [slug, setSlug] = useState(packages[0]?.slug);
  const p = packages.find((x) => x.slug === slug);
  const [people, setPeople] = useState(String(one && p ? p.min_guests || p.group_size || (p.unit === 'booking' ? 20 : 2) : 4));
  const [date, setDate] = useState('');
  const today = useToday(), { sent, send } = useSend();
  if (!p) return null;
  const n = Math.max(0, Math.floor(+people || 0)), e = estimate(p, n);
  const step = (by: number) => setPeople(String(Math.min(500, Math.max(1, n + by))));
  return (
    <form className="book" action={`https://wa.me/${site.phoneRaw}`} method="get" target="_blank" onSubmit={(ev) => {
      ev.preventDefault();
      const d = new FormData(ev.currentTarget), name = String(d.get('name')).trim(), contact = String(d.get('contact')).trim();
      const channel = (ev.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'email' ? 'email' : 'whatsapp';
      send({ kind: 'trip', slug: p.slug, interest: p.name, name, contact, date, people: n, channel }, [
        `Hello ${site.name}, I would like to book: ${p.name}.`, `Name: ${name}`, `Contact: ${contact}`, date && `Date: ${longDay(date)}`, n && `People: ${n}`,
        e.sure && n && `Estimated total: ${usd(e.cost)}`, 'Please confirm availability and what is included.'].filter(Boolean).join('\n'));
    }}>
      {!one && <div><label htmlFor="b-trip">Trip</label><select id="b-trip" value={slug} onChange={(ev) => setSlug(ev.target.value)}>{packages.map((x) => <option key={x.slug} value={x.slug}>{x.card_title}</option>)}</select></div>}
      <input type="hidden" name="text" value={`Hello ${site.name}, I would like to book: ${p.name} (${priceText(p)}).`} />
      <div className="pair"><div><label htmlFor="b-date">Date</label><input id="b-date" type="date" min={today || undefined} value={date} onChange={(ev) => setDate(ev.target.value)} /></div>
        <div><label htmlFor="b-n">People</label><div className="step"><button type="button" aria-label="One person fewer" onClick={() => step(-1)}>−</button><input id="b-n" type="number" inputMode="numeric" min={1} max={500} required value={people} onChange={(ev) => setPeople(ev.target.value)} /><button type="button" aria-label="One person more" onClick={() => step(1)}>+</button></div></div></div>
      <div className="pair"><Person id="b" /></div>
      <div role="status"><p className="total"><span>{e.label}</span> <strong>{usd(e.cost)}</strong></p><p className="fine">{e.note || [unitText(p), noteText(p)].filter(Boolean).join('. ')}</p></div>
      <button className="btn" type="submit" value="whatsapp"><Icon n="chat" />Send on WhatsApp</button>
      <button className="btn line" type="submit" value="email"><Icon n="mail" />Send by email</button>
      <Result sent={sent} />
      <div className="next-steps"><b>What happens next</b><ol><li>Your message opens written out. Press send.</li><li>We reply to confirm the date, the price and what is included.</li><li>You decide. Nothing is booked before that, and you do not pay on this website.</li></ol></div>
      <p className="fine">Not ready to book? <a href={wa(`Hello ${site.name}, I have a question about: ${p.name}.`)} target="_blank" rel="noopener">Ask a question on WhatsApp</a>. <Privacy /></p>
    </form>
  );
}

export function ContactForm({ packages }: { packages: Package[] }) {
  const today = useToday(), { sent, send } = useSend();
  return (
    <form className="book write" action={`https://wa.me/${site.phoneRaw}`} method="get" target="_blank" onSubmit={(ev) => {
      ev.preventDefault();
      const d = new FormData(ev.currentTarget), v = (k: string) => String(d.get(k) ?? '').trim();
      const channel = (ev.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'email' ? 'email' : 'whatsapp';
      const pkg = packages.find((p) => p.name === v('interest'));
      send({ kind: 'enquiry', slug: pkg?.slug, interest: v('interest'), name: v('name'), contact: v('contact'), date: v('date'), people: +v('people') || 0, message: v('text'), channel }, [
        `Hello ${site.name}, my name is ${v('name')}.`, `Contact: ${v('contact')}`, `Interested in: ${v('interest')}`, v('date') && `Date: ${longDay(v('date'))}`, v('people') && `People: ${v('people')}`, v('text') && `\n${v('text')}`].filter(Boolean).join('\n'));
    }}><h2>Plan a trip</h2>
      <div className="pair"><Person id="c" /></div>
      <label htmlFor="c-pkg">What interests you?</label>
      <select id="c-pkg" name="interest"><option>I am not sure yet</option>{packages.map((p) => <option key={p.slug}>{p.name}</option>)}<option>Sipi Falls or Mount Elgon</option><option>Custom itinerary</option><option>Shuttle service</option><option>Hotel booking</option><option>Airport meet and greet</option></select>
      <div className="pair"><div><label htmlFor="c-date">Date, if you know it</label><input id="c-date" name="date" type="date" min={today || undefined} /></div><div><label htmlFor="c-n">Number of people</label><input id="c-n" name="people" type="number" min={1} max={500} inputMode="numeric" /></div></div>
      <label htmlFor="c-msg">Message</label><textarea id="c-msg" name="text" rows={4} maxLength={3000} />
      <div className="row"><button className="btn" type="submit" value="whatsapp"><Icon n="chat" />Send on WhatsApp</button><button className="btn line" type="submit" value="email"><Icon n="mail" />Send by email</button></div>
      <Result sent={sent} />
      <p className="fine">This opens WhatsApp or your email app with the message ready to send. <Privacy /></p></form>
  );
}
