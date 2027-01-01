import Link from 'next/link';
import { Trips } from '@/components/site/trips';
import { ContactBand, HeadBand, Icon, JsonLd, Pic } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { fromPrice, pkgPath, usd, wa } from '@/lib/format';
import { crumbsLd, graph, listLd, meta } from '@/lib/seo';

const load = async () => {
  const { packages, photos } = await getContent();
  return { packages, photos, page: { path: '/tours', photos, packages, og: 'nile-boat', title: 'Jinja Tour Packages and Prices | Atlas Uganda Explorers',
    desc: `Compare ${packages.length} tour packages in Jinja, Uganda, from ${fromPrice(packages)}. Nile cruises, rafting, waterfalls, culture, family days and team building.` } };
};
export const generateMetadata = async () => meta((await load()).page);

export default async function Tours() {
  const { packages, photos, page } = await load();
  const eco = packages.filter((p) => p.slug.startsWith('eco-'));
  const rows = [...new Set(eco.flatMap((p) => p.items))].filter((i) => !/fees|Transportation/.test(i));
  const person = fromPrice(packages, 'person'), family = fromPrice(packages, 'family');
  return <>
    <JsonLd data={graph(packages, page, [crumbsLd([['Home', '/'], ['Trips and prices', '/tours']]), listLd('Tour packages and prices', packages)])} />
    <HeadBand title="Trips and prices" crumb="Trips and prices" text={`${packages.length} trips in and around Jinja.${person ? ` Prices start at ${person} per person${family ? `, and family trips start at ${family} per family` : ''}.` : ''}`} />
    <Trips packages={packages} photos={photos} heading="All our trips" />
    {eco.length > 1 && <section className="band tint" id="compare"><div className="wrap">
      <div className="title"><h2>Compare the eco-adventure packages</h2><p>See what each price covers, side by side.</p></div>
      <div className="scroll"><table><thead><tr><th scope="col">Included</th>{eco.map((p) => <th key={p.slug} scope="col"><Link href={pkgPath(p)}>{p.card_title.replace('Eco-Adventure ', '')}</Link><br />{usd(p.price)}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r}><th scope="row">{r}</th>{eco.map((p) => <td key={p.slug}>{p.items.includes(r) ? <span className="yes"><Icon n="check" /><span className="sr">Yes</span></span> : <span className="no">No</span>}</td>)}</tr>)}</tbody></table></div>
    </div></section>}
    <section className="band" id="beyond-jinja"><div className="wrap">
      <div className="title"><h2>Beyond Jinja</h2><p>These trips are planned around your dates, group size and budget. Ask for a quote.</p></div>
      <div className="trio">
        <article id="sipi-falls"><div className="shot"><Pic id="sipi-falls-guide" photos={photos} sizes="(max-width:860px) 92vw, 400px" /></div><h3>Sipi Falls</h3><p>Hike to the three waterfalls of Sipi on the slopes of Mount Elgon. Add a coffee tour, caves, the King&apos;s Viewpoint over the Karamoja plains, or abseiling on the highest fall.</p><Link className="more" href="/guides/sipi-falls">Sipi Falls guide <Icon n="arrow" /></Link></article>
        <article id="mount-elgon"><div className="shot"><Pic id="sipi-falls-banner" photos={photos} sizes="(max-width:860px) 92vw, 400px" /></div><h3>Mount Elgon</h3><p>Guided hiking and summit expeditions with camping, wildlife and mountain views around Kapchorwa.</p></article>
        <article id="activities"><div className="shot"><Pic id="kayaking" photos={photos} sizes="(max-width:860px) 92vw, 400px" /></div><h3>More in Jinja</h3><p>Ask us to add bungee jumping, kayaking, horse riding, jet skiing, sport fishing, a water slide, tubing in white water, or a getaway to Samuka Island.</p><Link className="more" href="/guides/things-to-do-in-jinja">Things to do in Jinja <Icon n="arrow" /></Link></article>
      </div>
      <a className="btn dark" href={wa('Hello Atlas Uganda Explorers, I would like a customised itinerary and quote.')} target="_blank" rel="noopener">Request a custom quote</a>
    </div></section>
    <ContactBand photos={photos} title="Not sure which one?" text="Tell us who is coming and how much time you have. We will suggest a package." />
  </>;
}
