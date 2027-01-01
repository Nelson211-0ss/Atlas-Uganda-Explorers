import { createHash } from 'node:crypto';
import { pkgPath } from './format';
import { guidePath, guides } from './guides';
import type { Package, Photo, Photos } from './types';

// The picture people see when a page is shared on WhatsApp, Facebook, X and so on.
// Pages with a photo show it beside the title. Pages without one show the title across the whole card.
export type Card = { title: string; label: string; photo?: string; tone: Package['tile_tone'] };

const pages: Record<string, Card> = {
  '/': { title: 'Jinja tours, Nile rafting and family trips', label: 'Jinja, Uganda', photo: 'river-tubing', tone: 'brown' },
  '/tours': { title: 'All our trips and prices', label: 'Jinja, Uganda', photo: 'rafting-falls', tone: 'brown' },
  '/services': { title: 'Transport, hotels and custom trips', label: 'Travel services', photo: 'airport-welcome', tone: 'brown' },
  '/about': { title: 'Your local guides in Jinja', label: 'About us', photo: 'guide-and-guest', tone: 'brown' },
  '/faq': { title: 'Your questions, answered', label: 'Before you book', photo: 'kayaking', tone: 'brown' },
  '/contact': { title: 'Talk to us and plan your trip', label: 'Contact', photo: 'nile-jetty', tone: 'brown' },
  '/guides': { title: 'The Jinja travel guide', label: 'Plan your visit', photo: 'sunset-cruise', tone: 'brown' },
  '/privacy': { title: 'How we look after your details', label: 'Privacy', tone: 'sky' },
};

export function shareCards(packages: Package[]): Record<string, Card> {
  return {
    ...pages,
    ...Object.fromEntries(guides.map((g) => [guidePath(g), { title: g.h1, label: 'Jinja travel guide', photo: g.photo, tone: 'brown' as const }])),
    ...Object.fromEntries(packages.map((p) => [pkgPath(p), { title: p.card_title, label: 'Trip from Jinja, Uganda', photo: p.photos[0], tone: p.photos[0] ? 'brown' as const : p.tile_tone }])),
  };
}

export const shareFile = (path: string) => (path === '/' ? 'home' : path.slice(1)) + '.jpg';
export const sharePage = (file: string) => (file === 'home.jpg' ? '/' : '/' + file.replace(/\.jpg$/, ''));
export const biggest = (p: Photo) => `${p.path}-${Math.max(...p.widths)}.${p.ext}`;

// The address changes with the picture, because WhatsApp and Facebook keep an old one for as long as the address stays the same.
export function shareImage(path: string, packages: Package[], photos: Photos) {
  const card = shareCards(packages)[path], photo = card.photo ? photos[card.photo] : undefined;
  const version = createHash('sha1').update(JSON.stringify(['1', card, photo && [biggest(photo), photo.focus]])).digest('hex').slice(0, 8);
  return { url: `/share/${shareFile(path)}?v=${version}`, type: 'image/jpeg', width: 1200, height: 630, alt: `${card.title}. ${photo ? photo.alt : 'Atlas Uganda Explorers'}` };
}
