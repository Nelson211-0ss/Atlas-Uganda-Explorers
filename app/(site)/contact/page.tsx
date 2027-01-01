import { ContactForm } from '@/components/site/forms';
import { HeadBand, Icon, JsonLd } from '@/components/site/ui';
import { getContent } from '@/lib/data';
import { wa } from '@/lib/format';
import { crumbsLd, graph, meta } from '@/lib/seo';
import { site } from '@/lib/site';

const page = { path: '/contact', og: 'nile-jetty', title: 'Contact Atlas Uganda Explorers in Jinja, Uganda', desc: `Call or WhatsApp ${site.phone}, email us, or visit our office opposite Jinja Central Market to plan your tour.` };
export const generateMetadata = async () => meta({ ...page, photos: (await getContent()).photos });

export default async function Contact() {
  const { packages } = await getContent();
  return <>
    <JsonLd data={graph(packages, page, [crumbsLd([['Home', '/'], ['Contact', '/contact']])])} />
    <HeadBand title="Contact us" text="WhatsApp or a call is the simplest way to plan a tour. Give us your dates and group size to begin." crumb="Contact" />
    <section className="band"><div className="wrap two start"><div className="ways">
      <a href={wa('Hello Atlas Uganda Explorers, I would like to plan a trip.')} target="_blank" rel="noopener"><Icon n="chat" /><span><b>WhatsApp</b>{site.phone}</span></a>
      <a href={`tel:+${site.phoneRaw}`}><Icon n="phone" /><span><b>Call</b>{site.phone}</span></a>
      <a href={`mailto:${site.email}`}><Icon n="mail" /><span><b>Email</b>{site.email}</span></a>
      <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Royal Park Hotel, Kutch Road East, Jinja, Uganda')}`} target="_blank" rel="noopener"><Icon n="pin" /><span><b>Office, open in Google Maps</b>{site.street}, {site.city}. {site.landmark}.</span></a></div>
      <ContactForm packages={packages} /></div></section>
  </>;
}
