import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookForm } from '@/components/site/forms';
import { Card, Crumbs, Faq, GoogleRating, Icon, JsonLd, Pic } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { lead, noteText, pkgPath, priceText, unitText, usd } from '@/lib/format';
import { guideForPlace, guidePath, guidesFor } from '@/lib/guides';
import { packageQuestions } from '@/lib/questions';
import { crumbsLd, faqLd, graph, meta, tripLd } from '@/lib/seo';
import { places } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getContent()).packages.map(({ slug }) => ({ slug }));

const load = async ({ params }: Props) => {
  const { slug } = await params, { packages, photos } = await getContent(), p = packages.find((x) => x.slug === slug);
  if (!p) notFound();
  const name = p.name.replace(/ Package$/, ''), title = `${name}${/Jinja/.test(name) ? '' : ' in Jinja'}, ${usd(p.price)}`;
  const facts = `${lead(priceText(p))}${p.min_guests && p.min_rule !== 'recommended' ? `, minimum ${p.min_guests} guests` : ''}.`, desc = `${p.intro} ${facts}`.trim();
  return { p, packages, photos, page: { path: pkgPath(p), photos, packages, og: p.photos[0] ?? 'guide-and-guest', title: title.length <= 48 ? `${title} | Atlas Uganda` : title,
    updated: p.updated_at?.slice(0, 10), desc: desc.length <= 140 ? `${desc} Book on WhatsApp.` : desc } };
};
export const generateMetadata = async (props: Props): Promise<Metadata> => meta((await load(props)).page);

export default async function PackagePage(props: Props) {
  const { p, packages, photos, page } = await load(props);
  const qs = packageQuestions(p, packages), reads = guidesFor(p), pics = p.photos.length > 0;
  const stops = places.filter((pl) => p.items.some((i) => pl.match.test(i)));
  const related = [...packages.filter((q) => q !== p && q.category === p.category), ...packages.filter((q) => q.category !== p.category && q.who.some((w) => p.who.includes(w)))].slice(0, 3);
  return <>
    <JsonLd data={graph(packages, page, [crumbsLd([['Home', '/'], ['Trips and prices', '/tours'], [p.name, pkgPath(p)]]), tripLd(p, photos), faqLd(qs)])} />
    <section className={`head trip-head ${pics ? 'has-pics' : p.tile_tone}`}><div className="wrap"><Crumbs items={[['Home', '/'], ['Trips and prices', '/tours'], [p.card_title]]} /><div className="head-in"><h1>{p.name}</h1><p className="price"><strong>{usd(p.price)}</strong>{unitText(p)}{noteText(p) && <><br />{noteText(p)}</>}</p><a className="btn dark jump" href="#book">Book this trip</a></div></div></section>
    {pics && <div className={`wrap gallery n${p.photos.length}`}>{p.photos.map((i, n) => <div key={i}><Pic id={i} photos={photos} eager={n === 0} sizes={n ? '(max-width:900px) 46vw, 400px' : '(max-width:900px) 92vw, 800px'} /></div>)}</div>}
    <section className="band"><div className="wrap trip">
      <div>
        <p className="about"><b>{p.intro}</b> {p.about}</p>
        {p.items.length > 0 && <><h2>{p.label === 'Included' ? `What ${usd(p.price)} covers` : p.label}</h2>
          <ul className={`rules${p.items.length > 5 ? ' split' : ''}`}>{p.items.map((i) => <li key={i}>{i}</li>)}</ul></>}
        {p.note && <p className="note"><b>Good to know.</b> {p.note}</p>}
        {p.extra && <><h2>{p.extra.title}</h2><p>{p.extra.text}</p><ul className="rules split">{p.extra.items.map((i) => <li key={i}>{i}</li>)}</ul></>}
        {stops.length > 0 && <><h2>Where it stops</h2><ul className="where">{stops.map((pl) => <li key={pl.id}><Link href={guideForPlace[pl.id] ? `/guides/${guideForPlace[pl.id]}` : `/#${pl.id}`}>{pl.name}</Link><span>{pl.short || pl.text}</span></li>)}</ul></>}
        <h2>Questions about this trip</h2><Faq qs={qs} />
        {reads.length > 0 && <><h2>Read before you come</h2><ul className="where">{reads.map((g) => <li key={g.slug}><Link href={guidePath(g)}>{g.name}</Link><span>{g.desc}</span></li>)}</ul></>}
      </div>
      <aside id="book"><h2>Book this trip</h2><GoogleRating /><BookForm packages={[p]} /></aside>
    </div></section>
    {related.length > 0 && <section className="band tint"><div className="wrap"><div className="title"><h2>You may also like</h2><Link className="more" href="/tours">All trips <Icon n="arrow" /></Link></div><div className="cards three">{related.map((q) => <Card key={q.slug} p={q} photos={photos} />)}</div></div></section>}
  </>;
}
