import Link from 'next/link';
import { ContactBand, HeadBand, Icon, JsonLd, Pic } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { crumbsLd, graph, meta } from '@/lib/seo';

const page = { path: '/about', og: 'guide-and-guest', title: 'About Atlas Uganda Explorers | Tour Company in Jinja', desc: 'Atlas Uganda Explorers is a tour and travel company based in Jinja City, with nearly a decade of experience across Uganda and East Africa.' };
export const generateMetadata = async () => meta({ ...page, photos: (await getContent()).photos });

const values = [
  ['source-of-the-nile', 'Authentic experiences', "Trips that connect you with Uganda's people, culture and landscapes."],
  ['falls-bridge', 'Responsible tourism', 'Care for the environment and support for the communities we visit.'],
  ['team-group', 'Excellence', 'Attention to the details, so that your day runs smoothly.'],
];
export default async function About() {
  const { packages, photos } = await getContent();
  return <>
    <JsonLd data={graph(packages, { ...page, photos }, [crumbsLd([['Home', '/'], ['About', '/about']])])} />
    <HeadBand title="A Jinja company, showing you Jinja" text="Atlas Uganda Explorers is a full-service tour and travel company based in Jinja City, with nearly a decade of experience across Uganda and East Africa." crumb="About" />
    <section className="band"><div className="wrap two"><div className="shot"><Pic id="sipi-falls-banner" photos={photos} sizes="(max-width:860px) 92vw, 520px" /></div><div><h2>What we do</h2><p>We were set up to show visitors Uganda&apos;s culture, nature and communities. Today we host local and international travellers: individuals, couples, families, students, faith groups and companies.</p><p>Each trip is planned around the people on it. You can choose one of our {packages.length} packages, or ask for an itinerary of your own.</p><Link className="more" href="/tours">See trips and prices <Icon n="arrow" /></Link></div></div></section>
    <section className="band deep"><div className="wrap"><p className="mission">Our mission is to provide authentic, memorable and responsible tourism experiences that celebrate Uganda&apos;s natural beauty and cultural heritage while contributing to local conservation and community development.</p></div></section>
    <section className="band"><div className="wrap"><h2>What we stand for</h2><div className="trio">{values.map(([id, t, x]) => <article key={id}><div className="shot"><Pic id={id} photos={photos} sizes="(max-width:860px) 92vw, 400px" /></div><h3>{t}</h3><p>{x}</p></article>)}</div></div></section>
    <ContactBand photos={photos} title="Come and see us" text="Our office is in the Royal Park Hotel Building on Kutch Road East, opposite Jinja Central Market." />
  </>;
}
