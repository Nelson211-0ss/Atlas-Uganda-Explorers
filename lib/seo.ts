import type { Metadata } from 'next';
import { absolute, catName, pkgPath } from './format';
import { guidePath, type Guide } from './guides';
import { site } from './site';
import type { Package, Photos } from './types';

export const orgId = site.url + '/#business';

export function meta({ title, desc, path, photos, og = 'river-tubing' }: { title: string; desc: string; path: string; photos: Photos; og?: string }): Metadata {
  const photo = photos[og];
  const images = photo ? [{ url: absolute(photo.share_path), width: 1200, height: 630, alt: photo.alt }] : [];
  return {
    title, description: desc, alternates: { canonical: site.url + path },
    // Lets search engines show large photos and full-length answers
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    openGraph: { type: 'website', locale: 'en_GB', siteName: site.name, title, description: desc, url: site.url + path, images },
    twitter: { card: 'summary_large_image', title, description: desc, images },
  };
}

const business = (ps: Package[]) => ({
  '@type': 'TravelAgency', '@id': orgId, name: site.name, url: site.url + '/', slogan: site.tagline,
  description: 'Tour and travel company in Jinja, Uganda, offering Nile boat cruises, white water rafting, waterfall and cultural tours, family packages, team building and customised itineraries.',
  image: `${site.url}/images/og/river-tubing.jpg`, logo: `${site.url}/images/logo.webp`, telephone: site.phone.replace(/ /g, ''), email: site.email,
  ...(ps.length ? { priceRange: `US$${Math.min(...ps.map((p) => p.price))} to US$${Math.max(...ps.map((p) => p.price))}` } : {}), currenciesAccepted: 'USD',
  address: { '@type': 'PostalAddress', streetAddress: site.street, addressLocality: site.city, addressCountry: 'UG' },
  hasMap: site.map,
  contactPoint: { '@type': 'ContactPoint', contactType: 'reservations', telephone: site.phone.replace(/ /g, ''), email: site.email, url: site.url + '/contact', availableLanguage: 'English' },
  areaServed: [{ '@type': 'City', name: 'Jinja' }, { '@type': 'Country', name: 'Uganda' }],
  ...(site.social.length ? { sameAs: site.social } : {}),
});

export const graph = (ps: Package[], page: { title: string; desc: string; path: string; og?: string; updated?: string; photos?: Photos }, extra: object[]) => ({
  '@context': 'https://schema.org',
  '@graph': [business(ps), { '@type': 'WebPage', '@id': site.url + page.path + '#page', url: site.url + page.path, name: page.title, description: page.desc, inLanguage: 'en', about: { '@id': orgId },
    isPartOf: { '@id': site.url + '/#website' }, ...(page.path !== '/' ? { breadcrumb: { '@id': site.url + page.path + '#breadcrumb' } } : {}), ...(page.updated ? { dateModified: page.updated } : {}),
    ...(page.og && page.photos?.[page.og] ? { primaryImageOfPage: { '@type': 'ImageObject', url: absolute(page.photos[page.og].share_path), width: 1200, height: 630 } } : {}) },
    { '@type': 'WebSite', '@id': site.url + '/#website', url: site.url + '/', name: site.name, inLanguage: 'en', publisher: { '@id': orgId } }, ...extra],
});
export const crumbsLd = (items: [string, string][]) => ({ '@type': 'BreadcrumbList', '@id': site.url + items.at(-1)![1] + '#breadcrumb', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + path })) });
export const faqLd = (qs: [string, string][]) => ({ '@type': 'FAQPage', mainEntity: qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
export const listLd = (name: string, ps: Package[]) => ({ '@type': 'ItemList', name, numberOfItems: ps.length, itemListElement: ps.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: site.url + pkgPath(p) })) });

export const tripLd = (p: Package, photos: Photos) => {
  const url = site.url + pkgPath(p);
  return {
    '@type': 'TouristTrip', '@id': url + '#trip', name: p.name, description: `${p.intro} ${p.about}`.trim(), url, touristType: catName(p),
    ...(p.photos.length ? { image: p.photos.map((i) => absolute(photos[i].share_path)) } : {}), provider: { '@id': orgId },
    itinerary: { '@type': 'ItemList', itemListElement: p.items.map((name, i) => ({ '@type': 'ListItem', position: i + 1, name })) },
    offers: { '@type': 'Offer', price: p.price, priceCurrency: 'USD', url, seller: { '@id': orgId },
      ...(p.unit !== 'booking' ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: p.price, priceCurrency: 'USD', unitText: p.unit === 'group' ? `group of ${p.group_size}` : p.unit } } : {}),
      ...(p.min_guests && p.min_rule !== 'recommended' ? { eligibleQuantity: { '@type': 'QuantitativeValue', minValue: p.min_guests, unitText: 'guests' } } : {}) },
  };
};

export const guideLd = (g: Guide, photos: Photos) => {
  const url = site.url + guidePath(g);
  return {
    '@type': 'Article', '@id': url + '#article', headline: g.h1, description: g.desc, url, mainEntityOfPage: { '@id': url + '#page' }, inLanguage: 'en',
    datePublished: '2027-01-01', dateModified: g.updated, author: { '@id': orgId }, publisher: { '@id': orgId },
    ...(photos[g.photo] ? { image: absolute(photos[g.photo].share_path) } : {}), citation: g.sources.map(([, u]) => u),
    ...(g.place ? { about: { '@type': g.place.type, name: g.place.name } } : {}),
  };
};
