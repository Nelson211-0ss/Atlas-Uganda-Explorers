import { supabaseKey, supabaseUrl } from './supabase-config';

// Visitor counts use no cookies. See the privacy page and supabase/migrations for what is stored.
export const call = (fn: string, body: object) => fetch(`${supabaseUrl}/rest/v1/rpc/${fn}`, {
  method: 'POST', keepalive: true, headers: { apikey: supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

// People who use the dashboard are not counted as visitors in that browser.
export const staffKey = 'atlas-staff';
export const counted = () => { try { return !navigator.webdriver && !localStorage.getItem(staffKey); } catch { return !navigator.webdriver; } };

export function track(kind: 'view' | 'whatsapp' | 'call' | 'email', path: string, more: { referrer?: string; campaign?: string } = {}) {
  const id = crypto.randomUUID();
  if (counted()) call('track', { p_id: id, p_kind: kind, p_path: path, p_referrer: more.referrer || null, p_campaign: more.campaign || null }).catch(() => {});
  return id;
}

const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newReference = () => 'AUE-' + [...crypto.getRandomValues(new Uint8Array(6))].map((n) => letters[n % 32]).join('');

export type Request = { reference: string; kind: 'trip' | 'enquiry'; slug?: string; interest: string; name: string; contact: string; date: string; people: number; message?: string; channel: 'whatsapp' | 'email' };
export const saveRequest = async (r: Request) => {
  const res = await call('request_booking', {
    p_reference: r.reference, p_kind: r.kind, p_slug: r.slug ?? null, p_interest: r.interest, p_name: r.name, p_contact: r.contact,
    p_date: r.date || null, p_people: r.people || null, p_message: r.message ?? '', p_channel: r.channel, p_path: location.pathname,
  });
  if (!res.ok) throw new Error(`Booking not saved: ${res.status}`);
};
