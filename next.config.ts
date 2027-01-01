import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  // Files the share pictures are drawn from
  outputFileTracingIncludes: { '/share/[...file]': ['./assets/share/**', './public/images/*.webp'] },
  async headers() {
    return [
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ] },
      { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    ];
  },
  // Addresses from the earlier HTML site
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/favicon.svg', destination: '/favicon.png', permanent: true },
      { source: '/packages/:slug.html', destination: '/packages/:slug', permanent: true },
      { source: '/:page(tours|services|about|faq|contact).html', destination: '/:page', permanent: true },
      // The Vercel test address shows the same pages, so send visitors and search engines to the real one. The dashboard stays reachable.
      { source: '/:path((?!admin|api|_next).*)', has: [{ type: 'host', value: 'atlas-uganda-explorers.vercel.app' }], destination: 'https://atlasugandaexplorers.com/:path', permanent: true },
      { source: '/packages', destination: '/tours', permanent: true },
    ];
  },
};
export default config;
