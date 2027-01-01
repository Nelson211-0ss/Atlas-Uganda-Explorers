'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { wa } from '@/lib/format';
import { site } from '@/lib/site';
import { Icon } from './ui';

export type QuickTrip = { path: string; name: string; price: string; unit: string };

// On phones and tablets, keeps booking and WhatsApp in reach after the top of the page has scrolled away.
// It steps aside while a form is on screen.
export function QuickBar({ trips }: { trips: QuickTrip[] }) {
  const path = usePathname(), [past, setPast] = useState(false), [atForm, setAtForm] = useState(false);
  useEffect(() => {
    const check = () => setPast(scrollY > 480);
    check();
    addEventListener('scroll', check, { passive: true });
    setAtForm(false);
    const form = document.querySelector('form.book');
    const watch = new IntersectionObserver(([e]) => setAtForm(e.isIntersecting));
    if (form) watch.observe(form);
    return () => { removeEventListener('scroll', check); watch.disconnect(); };
  }, [path]);
  if (!past || atForm) return null;
  const trip = trips.find((t) => t.path === path);
  const text = trip ? `I have a question about: ${trip.name}.` : 'I would like to plan a trip.';
  return (
    <aside className="quick" aria-label="Book or ask">
      {trip ? <><p><strong>{trip.price}</strong><span>{trip.unit}</span></p><a className="btn" href="#book">Book this trip</a></>
        : path === '/tours' ? <Link className="btn" href="/contact">Get a quote</Link> : <Link className="btn" href="/tours">See trips and prices</Link>}
      <a className="btn dark" href={wa(`Hello ${site.name}, ${text}`)} target="_blank" rel="noopener"><Icon n="chat" />{trip ? <span className="sr">Ask about this trip on WhatsApp</span> : 'WhatsApp'}</a>
    </aside>
  );
}
