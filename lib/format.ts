import { categories, site } from './site';
import type { Package } from './types';

export const usd = (n: number) => 'US$' + n.toLocaleString('en-US');
export const wa = (text: string) => `https://wa.me/${site.phoneRaw}?text=${encodeURIComponent(text)}`;
export const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs.at(-1));
export const lead = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const catName = (p: Package) => categories.find((c) => c.id === p.category)!.name;
export const pkgPath = (p: Pick<Package, 'slug'>) => `/packages/${p.slug}`;
export const absolute = (path: string) => (path.startsWith('http') ? path : site.url + path);

export const unitText = (p: Package) => (p.unit === 'group' ? `per group of ${p.group_size}` : `per ${p.unit}`);
export const priceText = (p: Package) => usd(p.price) + (p.unit === 'booking' ? '' : ' ' + unitText(p));
export const minText = (p: Package) => (!p.min_guests ? '' : p.min_rule === 'recommended' ? `${p.min_guests} or more guests recommended` : `Minimum ${p.min_guests} guests`);
export const noteText = (p: Package) => minText(p) || (p.unit === 'booking' ? 'Group size confirmed in your quote' : '');
export const inHomeOrder = (ps: Package[]) => [...ps].sort((a, b) => a.home_position - b.home_position);

export const fromPrice = (ps: Package[], unit?: Package['unit']) => {
  const prices = ps.filter((p) => !unit || p.unit === unit).map((p) => p.price);
  return prices.length ? usd(Math.min(...prices)) : '';
};

// What the booking form shows, by package and number of people.
export function estimate(p: Package, people: number) {
  const min = p.min_rule === 'recommended' ? 0 : p.min_guests || 0, short = people < min;
  if (p.unit === 'booking') return { label: 'Price', cost: p.price, sure: false, note: 'We confirm the group size this price covers in your quote.' };
  if (p.unit === 'family') return { label: 'Price', cost: p.price, sure: false, note: 'One price for the family.' };
  if (p.unit === 'group') return { label: 'Price', cost: p.price, sure: false, note: `One price for a group of ${p.group_size}. We confirm the price for other group sizes.` };
  if (short && p.min_rule === 'required') return { label: 'Price', cost: p.price, sure: false, note: `per person. This trip needs at least ${min} guests.` };
  return { label: 'Estimated total', cost: p.price * (short ? min : people), sure: true, note: short ? `This trip is priced for at least ${min} guests, so smaller groups pay for ${min}.` : `${usd(p.price)} for each person.` };
}

export const longDay = (v: string) => (v ? new Date(v + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '');
