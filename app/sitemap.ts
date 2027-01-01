import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/data';
import { absolute, pkgPath } from '@/lib/format';
import { nav, site } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { packages, photos } = await getContent();
  return [
    { url: site.url + '/', images: [absolute('/images/og/river-tubing.jpg')] },
    ...nav.map(([u]) => ({ url: site.url + u })), { url: site.url + '/privacy' },
    ...packages.map((p) => ({ url: site.url + pkgPath(p), images: p.photos.map((id) => absolute(photos[id].share_path)) })),
  ];
}
