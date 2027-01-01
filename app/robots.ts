import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
// Search engines and AI assistants are welcome. The dashboard marks itself noindex.
export default (): MetadataRoute.Robots => ({ rules: { userAgent: '*', allow: '/' }, sitemap: `${site.url}/sitemap.xml` });
