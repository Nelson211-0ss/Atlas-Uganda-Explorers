import Link from 'next/link';
import { ContactBand, HeadBand, Icon, JsonLd } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { siteQuestions } from '@/lib/questions';
import { crumbsLd, faqLd, graph, meta } from '@/lib/seo';

const page = { path: '/faq', og: 'nile-boat', title: 'Jinja Tour Questions: Prices, Booking, Transport | Atlas Uganda', desc: 'Answers about tours in Jinja, Uganda: what they cost, how to book, minimum group sizes, transport, family packages, team building and custom trips.' };
export const generateMetadata = async () => meta({ ...page, photos: (await getContent()).photos });

export default async function Questions() {
  const { packages, photos } = await getContent(), qs = siteQuestions(packages).all;
  return <>
    <JsonLd data={graph(packages, { ...page, photos }, [crumbsLd([['Home', '/'], ['Questions', '/faq']]), faqLd(qs)])} />
    <HeadBand title="Questions about touring Jinja" text="Short answers on prices, booking, group sizes and transport." crumb="Questions" />
    <section className="band"><div className="wrap qa">{qs.map(([q, a]) => <article key={q}><h2>{q}</h2><p>{a}</p></article>)}</div><div className="wrap row"><Link className="more" href="/guides">Read our Jinja guides <Icon n="arrow" /></Link></div></section>
    <ContactBand photos={photos} title="Is your question missing?" text="Ask us on WhatsApp, by phone or by email." />
  </>;
}
