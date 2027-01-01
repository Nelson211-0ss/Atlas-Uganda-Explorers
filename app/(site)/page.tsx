import Link from 'next/link';
import { BookForm } from '@/components/site/forms';
import { River } from '@/components/site/river';
import { Trips } from '@/components/site/trips';
import { Faq, GoogleRating, GuideCard, Icon, JsonLd, Pic } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { fromPrice, inHomeOrder, pkgPath, usd } from '@/lib/format';
import { siteQuestions } from '@/lib/questions';
import { guideForPlace, guides } from '@/lib/guides';
import { graph, listLd, meta } from '@/lib/seo';
import { places } from '@/lib/site';

const load = async () => {
  const { packages, photos } = await getContent();
  return { packages, photos, page: { path: '/', photos, packages, og: 'river-tubing', title: 'Jinja Tours, Nile Rafting & Family Trips | Atlas Uganda Explorers',
    desc: `Tours in Jinja, Uganda from ${fromPrice(packages)}: Source of the Nile cruises, white water rafting, Busowoko Falls, family days and team building. See all ${packages.length} trips.` } };
};
export const generateMetadata = async () => meta((await load()).page);

export default async function Home() {
  const { packages, photos, page } = await load();
  const ordered = inHomeOrder(packages), team = packages.find((p) => p.slug === 'corporate-team-building');
  const at = (pl: (typeof places)[number]) => packages.filter((p) => p.items.some((i) => pl.match.test(i)));
  const stops = places.map((pl) => ({ id: pl.id, name: pl.name, count: `${at(pl).length} ${at(pl).length === 1 ? 'trip' : 'trips'}` }));
  const panels = Object.fromEntries(places.map((pl) => [pl.id, <div key={pl.id}><Pic id={pl.img} photos={photos} sizes="(max-width:900px) 92vw, 600px" /><h3>{pl.name}</h3><p>{pl.text}</p><div className="row">{at(pl).map((p) => <Link key={p.slug} className="pill" href={pkgPath(p)}>{p.card_title} <b>{usd(p.price)}</b></Link>)}</div>{guideForPlace[pl.id] && <Link className="more" href={`/guides/${guideForPlace[pl.id]}`}>Plan a visit to {/^Source/.test(pl.name) ? `the ${pl.name}` : pl.name} <Icon n="arrow" /></Link>}</div>]));
  return <>
    <JsonLd data={graph(packages, page, [listLd('Tour packages in Jinja, Uganda', packages)])} />
    <Trips packages={ordered} photos={photos} heading="Pick your day out"
      hero={<div className="wrap head-in"><h1>Jinja, where<br /> the Nile begins</h1><p className="lead">Float it, raft it, cruise it or stand under it. {packages.length} trips with local guides, from {fromPrice(packages)}.</p></div>} />
    <River stops={stops} panels={panels} />
    {team && <section className="team"><div><Pic id="team-tug-of-war" photos={photos} sizes="(max-width:900px) 100vw, 50vw" /></div>
      <div><h2>Get the whole office pulling</h2><p className="lead">Return transport, an instructor, team activities, lunch outdoors and a surprise gift for everyone. For companies, NGOs, banks and institutions.</p><p className="big">{usd(team.price)}</p><p>We confirm the group size this covers in your quote.</p><Link className="btn dark" href={pkgPath(team)}>See the team day</Link></div>
    </section>}
    <section className="band"><div className="wrap two">
      <div><h2>We live here. Let us show you round.</h2><p className="lead">Atlas Uganda Explorers is based in Jinja City, with nearly a decade of trips across Uganda and East Africa. We plan for individuals, couples, families and organisations, and shape each trip to the people on it.</p><p className="lead">Come and find us in the Royal Park Hotel Building, opposite Jinja Central Market.</p><GoogleRating /><Link className="more" href="/about">More about us <Icon n="arrow" /></Link></div>
      <div className="shot"><Pic id="guide-and-guest" photos={photos} sizes="(max-width:900px) 92vw, 580px" /></div>
    </div></section>
    <section className="band"><div className="wrap"><div className="title"><h2>Plan your time in Jinja</h2><Link className="more" href="/guides">All guides <Icon n="arrow" /></Link></div><div className="cards three">{guides.slice(0, 3).map((g) => <GuideCard key={g.slug} g={g} photos={photos} />)}</div></div></section>
    <section className="band tint"><div className="wrap two start"><div><h2>Good to know before you go</h2><Link className="more" href="/faq">All questions <Icon n="arrow" /></Link></div><Faq qs={siteQuestions(packages).home} /></div></section>
    <section className="dusk" id="book"><div className="dusk-pic"><Pic id="river-sunset" photos={photos} alt="" /></div><div className="wrap band two">
      <div><h2>When are you coming?</h2><p className="lead">Send your dates and group size. We reply with the price and what is included.</p></div>
      <BookForm packages={ordered} />
    </div></section>
  </>;
}
