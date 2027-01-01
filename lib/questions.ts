import { fromPrice, list, priceText, usd } from './format';
import { site } from './site';
import type { Package } from './types';

type QA = [question: string, answer: string];
const the = (p: Package) => `the ${p.name}`;

// Answers that mention prices or group sizes are written from the packages, so they never disagree with them.
export function siteQuestions(ps: Package[]) {
  const min = (rule: Package['min_rule']) => ps.filter((p) => p.min_guests && p.min_rule === rule);
  const cheapest = ps.filter((p) => p.unit === 'person').sort((a, b) => a.price - b.price)[0];
  const range = (xs: Package[], unit: string) => { const n = xs.map((p) => p.price), lo = Math.min(...n), hi = Math.max(...n); return `${lo === hi ? usd(lo) : `${usd(lo)} to ${usd(hi)}`} per ${unit}`; };
  const eco = ps.filter((p) => p.slug.startsWith('eco-')), raft = ps.find((p) => p.slug === 'white-water-rafting');
  const families = ps.filter((p) => p.unit === 'family'), team = ps.find((p) => p.slug === 'corporate-team-building');
  const parts = [eco.length && `eco-adventure packages are ${range(eco, 'person')}`, raft && `white water rafting is ${priceText(raft)}`, families.length && `family packages are ${range(families, 'family')}`].filter((x) => typeof x === 'string');
  const sentence = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const needs = [...min('required'), ...min('pay_minimum')], rides = ps.filter((p) => p.transport);

  const q: Record<string, QA | null> = {
    cost: [`How much does a tour in Jinja cost?`, `Our Jinja tours start at ${cheapest ? `${priceText(cheapest)} for ${the(cheapest)}` : fromPrice(ps)}.${parts.length ? ` ${sentence(list(parts))}.` : ''}`],
    where: ['Where is Jinja and how far is it from Kampala?', 'Jinja is a city in eastern Uganda where the River Nile leaves Lake Victoria. It is about 80 km east of Kampala by road. The drive usually takes two to three hours, depending on traffic.'],
    book: ['How do I book?', `Choose a package, pick your date and group size, and send the request on WhatsApp to ${site.phone} or by email to ${site.email}. We reply to confirm the date, the price and what is included before you commit.`],
    minimum: ['Do I need a minimum number of people?', needs.length ? `Some packages have one: ${list(needs.map((p) => `${the(p)} (${p.min_guests} guests)`))}.${min('pay_minimum').length ? ` A smaller group can still book ${list(min('pay_minimum').map(the))} by paying the equivalent of the minimum.` : ''}` : 'No. None of our listed packages has a minimum group size.'],
    transport: ['Is transport included?', rides.length ? `Transport is included in ${list(rides.map(the))}. For the other packages, ask us when you book and we will confirm it in your quote.` : 'Ask us when you book and we will confirm it in your quote.'],
    family: families.length ? ['Which package is best for families?', families.map((p) => `${sentence(the(p))} is ${priceText(p)}. ${p.intro}`).join(' ')] : null,
    team: team ? ['Can you organise corporate team building in Jinja?', `Yes. Our ${team.name} is ${usd(team.price)} and includes ${list(team.items.map((i) => i.charAt(0).toLowerCase() + i.slice(1)))}. Tell us your group size and we will confirm the quote.`] : null,
    custom: ['Can you plan a trip that is not on the list?', 'Yes. We prepare customised itineraries and quotes, including Sipi Falls, Mount Elgon and wider Uganda. We also run shuttle services. Send us your dates, group size and interests.'],
  };
  const real = (keys: string[]) => keys.map((k) => q[k]).filter((x): x is QA => !!x);
  return { all: real(Object.keys(q)), home: real(['book', 'cost', 'where', 'transport', 'custom']) };
}

const proper = /^(Source|Lake|Busowoko|Busoga|Gogolo|Uganda|New Nile|Nalubaale|Itanda|Jinja)/;
const suits: Record<string, string> = { solo: 'people travelling alone or as two', friends: 'groups of friends', family: 'families', company: 'company groups' };
const wet = 'Swimwear, a towel, dry clothes, shoes with grip, sunscreen and a waterproof pouch for your phone.';
// Questions that only make sense for one trip
function ownQuestions(p: Package, ps: Package[]): QA[] {
  const names = (xs: Package[]) => list(xs.map((x) => the(x)));
  if (p.slug === 'white-water-rafting') return [
    ['How hard are the rapids near Jinja?', 'The Nile near Jinja is known for big water, with rapids up to grade five and calm stretches between them. Tell us how experienced your group is and we will talk you through the day.'],
    ['Do I need to know how to swim?', 'Tell us before you book if anyone cannot swim, is under 18, is pregnant or has a medical condition. We will tell you whether this trip is right for them.'],
    ['What should I bring?', 'Swimwear or quick-drying clothes, secure shoes, sunscreen and dry clothes for afterwards.'],
  ];
  if (p.slug.startsWith('eco-')) {
    const others = ps.filter((x) => x !== p && x.slug.startsWith('eco-'));
    const diff = others.map((x) => { const only = x.items.filter((i) => !p.items.includes(i) && !/fees|Transportation/.test(i)).map((i) => (proper.test(i) ? i : i.charAt(0).toLowerCase() + i.slice(1))); return only.length ? `${the(x)} adds ${list(only)}` : ''; }).filter(Boolean);
    return [['What should I bring?', wet], ...(others.length ? [['How does it compare with the other eco-adventure packages?', `The others are ${names(others)}.${diff.length ? ` Compared with this one, ${list(diff)}. Prices are side by side on our trips page.` : ''}`] as QA] : [])];
  }
  if (p.slug === 'multi-activity-adventure') return [['What should I bring?', `${wet} Wear closed shoes for the zip-line and quad bikes.`]];
  if (p.slug === 'nile-landmarks-waterfalls-family-tour') return [['Can we swim at the falls?', 'Not at Itanda Falls, where the currents are dangerous. At Busowoko Falls, get in only where a guide tells you.']];
  if (p.slug === 'corporate-team-building') return [['What do you need from us for a quote?', 'Your date, the number of people, where you are travelling from and what you want the team to get out of the day.']];
  if (p.slug === 'jinja-market-photography-tour') return [['Can I photograph people at the market?', 'Ask first. Your guide introduces you to the traders, which makes asking easier.']];
  return [];
}
export function packageQuestions(p: Package, ps: Package[]): QA[] {
  const what = `costs ${priceText(p)}`;
  return [
    [`How much does the ${p.name} cost?`, `The ${p.name} ${what}.${p.min_guests ? (p.min_rule === 'recommended' ? ` We recommend a group of at least ${p.min_guests}.` : ` The minimum is ${p.min_guests} guests.`) : ''}${p.unit === 'booking' ? ' Tell us how many people are coming and we will confirm the group size this price covers.' : ''}`],
    ...(p.items.length ? [[p.label === 'Included' ? 'What is included?' : 'What will we do?', `${p.label === 'Included' ? 'The package includes' : 'The highlights are'}: ${list(p.items.map((i) => (proper.test(i) ? i : i.charAt(0).toLowerCase() + i.slice(1))))}.`] as QA] : []),
    ...(p.min_guests && p.min_rule === 'pay_minimum' ? [[`Can we book with fewer than ${p.min_guests} people?`, `Yes. A smaller group can book by paying the equivalent of ${p.min_guests} guests, which is ${usd(p.min_guests * p.price)}.`] as QA] : []),
    ...(p.transport ? [['Is transport included?', p.slug === 'white-water-rafting' ? 'Yes. We take you to the starting point and return you to your hotel.' : 'Yes. Transport is part of this package. Tell us where you are staying when you book.'] as QA] : []),
    ...ownQuestions(p, ps),
    ...(p.who.length ? [['Who is this trip for?', `It suits ${list(p.who.map((w) => suits[w]).filter(Boolean))}.`] as QA] : []),
    ['How do I book this trip?', `Send your date and group size with the form on this page, or message ${site.phone} on WhatsApp. We confirm the price and what is included before you commit.`],
  ];
}
