import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContactBand, Crumbs, Faq, GuideCard, Icon, JsonLd, Pic, Rich } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { fromPrice, pkgPath, priceText, wa } from '@/lib/format';
import { guidePath, guides } from '@/lib/guides';
import { crumbsLd, faqLd, graph, guideLd, meta } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));

const load = async ({ params }: Props) => {
  const { slug } = await params, { packages, photos } = await getContent(), g = guides.find((x) => x.slug === slug);
  if (!g) notFound();
  return { g, packages, photos, page: { path: guidePath(g), photos, packages, og: g.photo, title: g.title, desc: g.desc, updated: g.updated } };
};
export const generateMetadata = async (props: Props): Promise<Metadata> => meta((await load(props)).page);

export default async function GuidePage(props: Props) {
  const { g, packages, photos, page } = await load(props);
  const trips = packages.filter(g.trips), at = guides.indexOf(g), more = [1, 2, 3].map((n) => guides[(at + n) % guides.length]);
  const day = new Date(g.updated + 'T00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return <>
    <JsonLd data={graph(packages, page, [crumbsLd([['Home', '/'], ['Jinja guide', '/guides'], [g.name, guidePath(g)]]), guideLd(g, photos), faqLd(g.qs)])} />
    <section className="head"><div className="wrap"><Crumbs items={[['Home', '/'], ['Jinja guide', '/guides'], [g.name]]} /><div className="head-in"><h1>{g.h1}</h1></div></div></section>
    <section className="band"><div className="wrap trip guide">
      <div>
        <p className="answer"><b>In short</b>{g.answer}</p>
        <div className="row guide-go">{trips.length > 0 && <a className="btn" href="#go">See {trips.length === 1 ? 'the trip' : `${trips.length} trips`} from {fromPrice(trips)}</a>}<a className="btn line" href={wa(`Hello Atlas Uganda Explorers, I read your guide "${g.name}" and would like to plan a trip.`)} target="_blank" rel="noopener"><Icon n="chat" />Ask us on WhatsApp</a></div>
        {g.sections.map((s) => <section key={s.h}><h2>{s.h}</h2>
          {s.text.map((t) => <p key={t}><Rich t={t} /></p>)}
          {s.table && <div className="scroll"><table><thead><tr>{s.table.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{s.table.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody></table></div>}
          {s.items && <ul className="plain">{s.items.map((t) => <li key={t}><Rich t={t} /></li>)}</ul>}
        </section>)}
        {trips.length > 0 && <><h2 id="go">{g.tripsHeading}</h2><div className="scroll"><table><thead><tr><th scope="col">Trip</th><th scope="col">Price</th></tr></thead><tbody>{trips.map((p) => <tr key={p.slug}><th scope="row"><Link href={pkgPath(p)}>{p.card_title}</Link></th><td>{priceText(p)}</td></tr>)}</tbody></table></div></>}
        <h2>Common questions</h2><Faq qs={g.qs} />
        <p className="fine">Written by Atlas Uganda Explorers in Jinja. Updated {day}. Sources: {g.sources.map(([n, u], i) => <span key={u}>{i > 0 && ', '}<a href={u} rel="noopener">{n}</a></span>)}. Roads, fees and water levels change, so check with us before you travel.</p>
      </div>
      <div className="guide-pic"><Pic id={g.photo} photos={photos} eager sizes="(max-width:960px) 92vw, 560px" /></div>
    </div></section>
    <section className="band tint"><div className="wrap"><div className="title"><h2>Keep planning</h2><Link className="more" href="/guides">All guides <Icon n="arrow" /></Link></div><div className="cards three">{more.map((x) => <GuideCard key={x.slug} g={x} photos={photos} />)}</div></div></section>
    <ContactBand photos={photos} title="Want us to plan it?" text="Tell us who is coming and when. We reply with a plan and a price." />
  </>;
}
