'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { call, counted, track } from '@/lib/track';

// Counts page views, time on page, and taps on WhatsApp, phone and email links.
export function Tracker() {
  const path = usePathname(), came = useRef(false);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    // Only the first page of a visit has an outside referrer. Later pages keep "internal" out of the sources.
    const outside = !came.current && document.referrer && new URL(document.referrer).host !== location.host ? document.referrer : undefined;
    const source = came.current ? undefined : q.get('utm_source');
    came.current = true;
    const id = track('view', path, { referrer: source && /^[\w.-]+$/.test(source) ? `https://${source.includes('.') ? source : source + '.com'}` : outside, campaign: q.get('utm_campaign') ?? undefined });
    let open = 0, since = document.hidden ? 0 : Date.now(), sent = 0;
    const save = () => {
      if (since) { open += Date.now() - since; since = 0; }
      const s = Math.round(open / 1000);
      if (s > sent && counted()) { sent = s; call('track_time', { p_id: id, p_seconds: s }).catch(() => {}); }
    };
    const seen = () => { if (document.hidden) save(); else since = Date.now(); };
    document.addEventListener('visibilitychange', seen);
    addEventListener('pagehide', save);
    return () => { document.removeEventListener('visibilitychange', seen); removeEventListener('pagehide', save); save(); };
  }, [path]);
  useEffect(() => {
    const tap = (e: MouseEvent) => {
      const href = (e.target as Element).closest?.('a')?.href ?? '';
      const kind = href.startsWith('https://wa.me/') ? 'whatsapp' : href.startsWith('tel:') ? 'call' : href.startsWith('mailto:') ? 'email' : null;
      if (kind) track(kind, location.pathname);
    };
    document.addEventListener('click', tap);
    return () => document.removeEventListener('click', tap);
  }, []);
  return null;
}
