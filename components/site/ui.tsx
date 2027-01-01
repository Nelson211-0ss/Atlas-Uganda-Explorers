import Link from 'next/link';
import { noteText, pkgPath, unitText, usd, wa } from '@/lib/format';
import { guidePath, type Guide } from '@/lib/guides';
import { site } from '@/lib/site';
import type { Package, Photos } from '@/lib/types';

const paths = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  chat: <path d="M4 20l1.3-4A8 8 0 1 1 8.4 19z" />,
  mail: <path d="M3 6h18v12H3zM3 7l9 6 9-6" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z" />,
  pin: <><path d="M12 21s7-6.5 7-11.5a7 7 0 0 0-14 0C5 14.5 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  down: <path d="M5 9l7 7 7-7" />,
};
export const Icon = ({ n }: { n: keyof typeof paths }) => <svg className="i" viewBox="0 0 24 24" aria-hidden="true">{paths[n]}</svg>;

export const Logo = ({ alt }: { alt: string }) => <img src="/images/logo.webp" width={904} height={323} alt={alt} />;

export function Pic({ id, photos, sizes = '100vw', alt, eager = false }: { id: string; photos: Photos; sizes?: string; alt?: string; eager?: boolean }) {
  const p = photos[id];
  if (!p) return null;
  const big = p.widths[Math.min(1, p.widths.length - 1)];
  const src = (w: number) => `${p.path}-${w}.${p.ext}`;
  return <img src={src(big)} srcSet={p.widths.map((w) => `${src(w)} ${w}w`).join(', ')} sizes={sizes} width={big} height={Math.round((big * p.height) / p.width)}
    alt={alt ?? p.alt} style={{ objectPosition: p.focus }} {...(eager ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const, decoding: 'async' as const })} />;
}

export const GoogleRating = () => (
  <a className="rated" href={site.google.url} target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6-5.9-3.2-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z" /></svg><span><b>{site.google.rating} out of 5</b> from {site.google.reviews} Google reviews, {site.google.checked}</span></a>
);

export const Words = ({ p }: { p: Package }) => <span className={`words ${p.tile_tone}`}>{p.tile_words || p.card_title}</span>;

export const Card = ({ p, photos, intro }: { p: Package; photos: Photos; intro?: boolean }) => (
  <article className="card">
    <Link href={pkgPath(p)}>
      {/* Trips without photos show a few words on one of the brand colours instead. */}
      <div className="card-pic">{p.photos.length ? <Pic id={p.photos[0]} photos={photos} sizes="(max-width:640px) 240px, (max-width:1000px) 46vw, 320px" /> : <Words p={p} />}</div>
      <div className="card-text"><h3>{p.card_title}</h3><p className="price"><strong>{usd(p.price)}</strong> {unitText(p)}</p>
        {noteText(p) && <p className="fine">{noteText(p)}</p>}{intro && <p className="intro">{p.intro}</p>}</div>
    </Link>
  </article>
);

export const GuideCard = ({ g, photos }: { g: Guide; photos: Photos }) => (
  <article className="card"><Link href={guidePath(g)}><div className="card-pic"><Pic id={g.photo} photos={photos} sizes="(max-width:640px) 240px, 420px" /></div><div className="card-text"><h3>{g.name}</h3><p className="intro">{g.answer.split('. ')[0].replace(/\.?$/, '.')}</p></div></Link></article>
);
// Text with links written as [words](/address)
export const Rich = ({ t }: { t: string }) => <>{t.split(/(\[[^\]]+\]\([^)]+\))/).map((x, i) => { const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(x); return m ? <Link key={i} href={m[2]}>{m[1]}</Link> : x; })}</>;

export const Faq = ({ qs }: { qs: [string, string][] }) => <div className="faq">{qs.map(([q, a]) => <details key={q}><summary>{q}<i aria-hidden="true" /></summary><p>{a}</p></details>)}</div>;

export const Crumbs = ({ items }: { items: [string, string?][] }) => (
  <nav className="crumbs" aria-label="Breadcrumb">{items.flatMap(([t, u], i) => [i > 0 && <i key={i}>/</i>, u ? <Link key={t} href={u}>{t}</Link> : <span key={t} aria-current="page">{t}</span>])}</nav>
);
export const HeadBand = ({ title, text, crumb }: { title: string; text: string; crumb: string }) => (
  <section className="head"><div className="wrap"><Crumbs items={[['Home', '/'], [crumb]]} /><div className="head-in"><h1>{title}</h1><p className="lead">{text}</p></div></div></section>
);
export const ContactBand = ({ title, text, photos }: { title: string; text: string; photos: Photos }) => (
  <section className="dusk"><div className="dusk-pic"><Pic id="river-sunset" photos={photos} alt="" /></div><div className="wrap band">
    <h2>{title}</h2><p className="lead">{text}</p>
    <div className="row"><a className="btn" href={wa('Hello Atlas Uganda Explorers, I would like to plan a trip.')} target="_blank" rel="noopener"><Icon n="chat" />Chat on WhatsApp</a><Link className="btn line" href="/contact">Other ways to reach us</Link></div>
  </div></section>
);
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
