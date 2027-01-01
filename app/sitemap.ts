import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/data';
import { absolute, pkgPath } from '@/lib/format';
import { guidePath, guides } from '@/lib/guides';
import { nav, site } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { packages, photos } = await getContent();
  return [
    { url: site.url + '/', images: [absolute('/images/og/river-tubing.jpg')] },
    ...nav.map(([u]) => ({ url: site.url + u })), { url: site.url + '/privacy' },
    ...guides.map((g) => ({ url: site.url + guidePath(g), lastModified: g.updated, images: photos[g.photo] ? [absolute(photos[g.photo].share_path)] : [] })),
    ...packages.map((p) => ({ url: site.url + pkgPath(p), lastModified: p.updated_at?.slice(0, 10), images: p.photos.map((id) => absolute(photos[id].share_path)) })),
  ];
}
