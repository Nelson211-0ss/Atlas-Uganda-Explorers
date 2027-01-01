import Link from 'next/link';
import { ContactBand, HeadBand, Icon, JsonLd, Pic } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { crumbsLd, graph, meta, orgId } from '@/lib/seo';
import { services, site } from '@/lib/site';

const page = { path: '/services', og: 'boat-guests', title: 'Travel Services in Jinja, Uganda | Atlas Uganda Explorers', desc: 'Family tours, custom itineraries, shuttle services, hotel booking, airport meet and greet, honeymoons and corporate team building from Jinja, Uganda.' };
export const generateMetadata = async () => meta({ ...page, photos: (await getContent()).photos });

export default async function Services() {
  const { packages, photos } = await getContent();
  const team = packages.some((p) => p.slug === 'corporate-team-building');
  return <>
    <JsonLd data={graph(packages, { ...page, photos }, [crumbsLd([['Home', '/'], ['Services', '/services']]), ...services.map(([id, name, description]) => ({ '@type': 'Service', '@id': `${site.url}/services#${id}`, name, description, provider: { '@id': orgId }, areaServed: { '@type': 'Country', name: 'Uganda' } }))])} />
    <HeadBand title="Travel services in Jinja" text="Alongside our tour packages, we handle transport, hotels, airport arrivals and trips planned from scratch." crumb="Services" />
    <section className="band"><div className="wrap svcs">{services.map(([id, n, t, im, u, l]) => <article key={id} id={id}><div className="shot"><Pic id={im} photos={photos} sizes="(max-width:860px) 92vw, 600px" /></div><div><h2>{n}</h2><p>{t}</p><Link className="more" href={id === 'team-building' && team ? '/packages/corporate-team-building' : u}>{l} <Icon n="arrow" /></Link>{(id === 'shuttle' || id === 'airport') && <p>See <Link href="/guides/kampala-to-jinja">how to get from Kampala or Entebbe to Jinja</Link>.</p>}</div></article>)}</div></section>
    <ContactBand photos={photos} title="Need several of these?" text="One message is enough. Tell us the whole plan and we will quote for it together." />
  </>;
}
