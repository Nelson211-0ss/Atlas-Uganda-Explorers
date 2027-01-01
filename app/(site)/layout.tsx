import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { fonts } from '@/app/fonts';
import { Header } from '@/components/site/header';
import { QuickBar } from '@/components/site/quickbar';
import { Tracker } from '@/components/site/tracker';
import { Logo } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { pkgPath, unitText, usd } from '@/lib/format';
import { guidePath, guides } from '@/lib/guides';
import { nav, site } from '@/lib/site';
import './site.css';

export const metadata: Metadata = { metadataBase: new URL(site.url), icons: { icon: { url: '/favicon.png', type: 'image/png', sizes: '96x96' } } };
export const viewport: Viewport = { themeColor: '#ffffff', viewportFit: 'cover' };

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { packages } = await getContent();
  return (
    <html lang="en" className={fonts} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <footer className="foot"><div className="wrap">
          <div><Link className="logo" href="/"><Logo alt="Atlas Uganda Explorers, Gateway to Nature's Wonders" /></Link>
            <address><h2>Visit us</h2><p>{site.street}, {site.city}, Uganda</p><p>{site.landmark}</p><h2>Talk to us</h2><a href={`tel:+${site.phoneRaw}`}>{site.phone}</a><a href={`mailto:${site.email}`}>{site.email}</a>{site.social.map((s) => <a key={s} href={s} rel="noopener">{new URL(s).hostname.replace('www.', '')}</a>)}</address></div>
          <nav className="trips" aria-label="Trips"><h2>Trips</h2><div>{packages.map((p) => <Link key={p.slug} href={pkgPath(p)}>{p.card_title}</Link>)}</div></nav>
          <nav aria-label="Company"><h2>Company</h2>{nav.map(([u, t]) => <Link key={u} href={u}>{t}</Link>)}<Link href="/privacy">Privacy</Link><h2 className="next">Jinja guides</h2>{guides.map((g) => <Link key={g.slug} href={guidePath(g)}>{g.name}</Link>)}</nav>
        </div><p className="wrap fine">© {new Date().getFullYear()} {site.name}. Prices are in US dollars.</p></footer>
        <QuickBar trips={packages.map((p) => ({ path: pkgPath(p), name: p.name, price: usd(p.price), unit: unitText(p) }))} />
        <Tracker />
      </body>
    </html>
  );
}
