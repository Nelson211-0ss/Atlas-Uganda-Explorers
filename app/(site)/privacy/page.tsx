import { HeadBand, JsonLd } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { crumbsLd, graph, meta } from '@/lib/seo';
import { site } from '@/lib/site';

const page = { path: '/privacy', title: 'Privacy | Atlas Uganda Explorers', desc: 'What Atlas Uganda Explorers stores when you send a booking request or visit this website, and how to have it removed.' };
export const generateMetadata = async () => meta({ ...page, photos: (await getContent()).photos });

export default async function Privacy() {
  const { packages } = await getContent();
  return <>
    <JsonLd data={graph(packages, page, [crumbsLd([['Home', '/'], ['Privacy', '/privacy']])])} />
    <HeadBand title="Your privacy" text="What we store when you visit or send a request, and why." crumb="Privacy" />
    <section className="band"><div className="wrap qa">
      <article><h2>When you send a request</h2><p>We store your name, phone number or email, the trip, the date, the number of people and your message, so that we can answer you and plan the trip. Only our team can see them. WhatsApp or your email provider also handles the message you send.</p></article>
      <article><h2>When you visit</h2><p>We count visits without cookies. We store the page, the site you came from, your country, and the type of device and browser. Your internet address is turned into a code that changes every day and is not stored, so we cannot recognise you from one day to the next.</p></article>
      <article><h2>Where it is kept</h2><p>Requests and visit counts are stored in a database run by Supabase in the European Union. The website is hosted by Vercel. We do not sell your details or use them for advertising.</p></article>
      <article><h2>Seeing or removing your details</h2><p>Write to <a href={`mailto:${site.email}`}>{site.email}</a> or call {site.phone} with your booking reference. We will show you what we hold, correct it or delete it.</p></article>
    </div></section>
  </>;
}
