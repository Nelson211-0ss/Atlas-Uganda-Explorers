import { ContactBand, GuideCard, HeadBand, JsonLd } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { guidePath, guides } from '@/lib/guides';
import { crumbsLd, graph, meta } from '@/lib/seo';
import { site } from '@/lib/site';

const page = { path: '/guides', og: 'nile-jetty', title: 'Jinja Travel Guide | Atlas Uganda Explorers', desc: 'Plan a trip to Jinja, Uganda: what to do, the Source of the Nile, Busowoko and Sipi Falls, the road from Kampala, and the weather month by month.' };
export const generateMetadata = async () => meta({ ...page, photos: (await getContent()).photos });

export default async function Guides() {
  const { packages, photos } = await getContent();
  return <>
    <JsonLd data={graph(packages, { ...page, photos }, [crumbsLd([['Home', '/'], ['Jinja guide', '/guides']]), { '@type': 'ItemList', name: 'Jinja travel guides', numberOfItems: guides.length, itemListElement: guides.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.name, url: site.url + guidePath(g) })) }])} />
    <HeadBand title="Your guide to Jinja" text="Where to go, how to get here and when to come, from a company based in the city." crumb="Jinja guide" />
    <section className="band"><div className="wrap cards three">{guides.map((g) => <GuideCard key={g.slug} g={g} photos={photos} />)}</div></section>
    <ContactBand photos={photos} title="Ask someone who lives here" text="Send us your dates and questions. We will help you plan the days." />
  </>;
}
