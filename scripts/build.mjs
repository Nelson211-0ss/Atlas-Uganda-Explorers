// Builds every page from data/. No dependencies: node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, categories, faqs } from '../data/site.mjs';
import { packages, places, homeOrder, focus, alts } from '../data/packages.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const images = JSON.parse(fs.readFileSync(path.join(root, 'data/images.json')));
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const usd = (n) => 'US$' + n.toLocaleString('en-US');
const wa = (text) => `https://wa.me/${site.phoneRaw}?text=${encodeURIComponent(text)}`;
const catName = (id) => categories.find((c) => c.id === id);
const list = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs.at(-1));
const pkgUrl = (p) => `packages/${p.slug}`;
const lead = (t) => t.charAt(0).toUpperCase() + t.slice(1);

const priceText = (p) => usd(p.price) + (p.unit ? ' ' + p.unit : '');
const minText = (p) => (!p.min ? '' : p.minSoft ? `${p.min} or more guests recommended` : `Minimum ${p.min} guests`);

/* ---------- small pieces ---------- */
const I = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  chat: '<path d="M4 20l1.3-4A8 8 0 1 1 8.4 19z"/>',
  mail: '<path d="M3 6h18v12H3zM3 7l9 6 9-6"/>',
  phone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  pin: '<path d="M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
};
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

const logo = (alt) => `<img src="${base}images/logo.webp" width="904" height="323" alt="${alt}">`;

let base = '';
const pic = (name, { sizes = '100vw', alt = alts[name], cls = '', eager = false } = {}) => {
  const m = images[name];
  if (!m) throw new Error('No image: ' + name);
  const ws = m.ws, big = ws[Math.min(1, ws.length - 1)];
  return `<img${cls ? ` class="${cls}"` : ''} src="${base}images/${name}-${big}.webp" srcset="${ws.map((w) => `${base}images/${name}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${big}" height="${Math.round((big * m.h) / m.w)}" alt="${e(alt)}"${focus[name] ? ` style="object-position:${focus[name]}"` : ''}${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
};
// Trips without photos show a few words on one of the brand colours instead.
const media = (p, o) => (p.words ? `<span class="words ${p.tone}">${e(p.words)}</span>` : pic(p.imgs[0], o));
const unitText = (p) => p.unit || 'per booking';
const noteText = (p) => minText(p) || (p.unit ? '' : 'Group size confirmed in your quote');

const card = (p, intro) => `<article class="card" data-cat="${p.cat}" data-who="${p.who.join(' ')}" data-price="${p.price}">
  <a href="${base}${pkgUrl(p)}">
    <div class="card-pic">${media(p, { sizes: '(max-width:640px) 240px, (max-width:1000px) 46vw, 320px' })}</div>
    <div class="card-text"><h3>${e(p.card)}</h3><p class="price"><strong>${usd(p.price)}</strong> ${unitText(p)}</p>${noteText(p) ? `<p class="fine">${noteText(p)}</p>` : ''}${intro ? `<p class="intro">${e(p.intro)}</p>` : ''}</div>
  </a>
</article>`;

const faqBlock = (qs) => `<div class="faq">${qs.map(([q, a]) => `<details><summary>${e(q)}<i aria-hidden="true"></i></summary><p>${e(a)}</p></details>`).join('')}</div>`;

const contactBand = (title, text) => `<section class="dusk"><div class="dusk-pic">${pic('river-sunset', { alt: '' })}</div><div class="wrap band">
  <h2>${title}</h2><p class="lead">${text}</p>
  <div class="row"><a class="btn" href="${wa('Hello Atlas Uganda Explorers, I would like to plan a trip.')}" target="_blank" rel="noopener">${icon('chat')}Chat on WhatsApp</a><a class="btn line" href="${base}contact">Other ways to reach us</a></div>
</div></section>`;

// One booking form. With a package it books that trip. Without one it offers all of them.
const bookData = (p) => `data-name="${e(p.name)}" data-price="${p.price}" data-unit="${p.unit}" data-min="${p.min && !p.minSoft ? p.min : ''}" data-bill="${p.billMin ? 1 : ''}"`;
const bookForm = (p) => {
  const first = p || packages.find((q) => q.slug === homeOrder[0]);
  return `<form class="book" action="https://wa.me/${site.phoneRaw}" method="get" target="_blank" data-book${p ? ' ' + bookData(p) : ''}>
    ${p ? '' : `<div class="needs-js" hidden><label for="b-trip">Trip</label><select id="b-trip">${homeOrder.map((s) => packages.find((q) => q.slug === s)).map((q) => `<option value="${q.slug}" ${bookData(q)}>${e(q.card)}</option>`).join('')}</select></div>`}
    <input type="hidden" name="text" value="${e(p ? `Hello Atlas Uganda Explorers, I would like to book: ${p.name} (${priceText(p)}).` : 'Hello Atlas Uganda Explorers, I would like to book a trip.')}">
    <div class="pair needs-js" hidden><div><label for="b-date">Date</label><input id="b-date" type="date"></div>
    <div><label for="b-n">People</label><div class="step"><button type="button" data-step="-1" aria-label="One person fewer">−</button><input id="b-n" type="number" inputmode="numeric" min="1" max="500" value="${p ? p.min || (p.unit ? 2 : 20) : 4}"><button type="button" data-step="1" aria-label="One person more">+</button></div></div></div>
    <div role="status"><p class="total"><span data-total-label>${p ? 'Price' : 'Prices from'}</span> <strong data-total>${usd(p ? p.price : Math.min(...packages.map((q) => q.price)))}</strong></p><p class="fine" data-total-note>${p ? [p.unit, noteText(p)].filter(Boolean).join('. ') : first.unit}</p></div>
    <button class="btn" type="submit">${icon('chat')}Send on WhatsApp</button>
    <p class="fine">WhatsApp opens with your request written out. Nothing is booked until we confirm the date and price. You can also <a href="mailto:${site.email}${p ? `?subject=${encodeURIComponent('Booking request: ' + p.name)}` : ''}">send an email</a>.</p>
  </form>`;
};

/* ---------- structured data ---------- */
const orgId = site.url + '/#business';
const business = {
  '@type': 'TravelAgency', '@id': orgId, name: site.name, url: site.url + '/', slogan: site.tagline,
  description: 'Tour and travel company in Jinja, Uganda, offering Nile boat cruises, white water rafting, waterfall and cultural tours, family packages, team building and customised itineraries.',
  image: `${site.url}/images/og/river-tubing.jpg`, logo: `${site.url}/images/logo.webp`, telephone: site.phone.replace(/ /g, ''), email: site.email,
  priceRange: `US$${Math.min(...packages.map((p) => p.price))} to US$${Math.max(...packages.map((p) => p.price))}`, currenciesAccepted: 'USD',
  address: { '@type': 'PostalAddress', streetAddress: site.street, addressLocality: site.city, addressCountry: 'UG' },
  areaServed: [{ '@type': 'City', name: 'Jinja' }, { '@type': 'Country', name: 'Uganda' }],
  ...(site.social.length ? { sameAs: site.social } : {}),
};
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + '/' + u })) });
const faqLd = (qs) => ({ '@type': 'FAQPage', mainEntity: qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

/* ---------- page shell ---------- */
const nav = [['tours', 'Trips and prices'], ['services', 'Services'], ['about', 'About'], ['faq', 'Questions'], ['contact', 'Contact']];
const pages = [];
function page({ file, title, desc, og = 'river-tubing', ld = [], body, index = true }) {
  const url = file === 'index.html' ? '' : file.replace(/\.html$/, '');
  const canonical = `${site.url}/${url}`;
  const home = file === '404.html' ? '/' : base || './';
  if (title.length > 65) console.warn(`Title is ${title.length} characters: ${title}`);
  if (desc.length > 165) console.warn(`Description is ${desc.length} characters: ${file}`);
  const graph = { '@context': 'https://schema.org', '@graph': [business, { '@type': 'WebPage', '@id': canonical + '#page', url: canonical, name: title, description: desc, inLanguage: 'en', about: { '@id': orgId } }, ...ld] };
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
${index ? `<link rel="canonical" href="${canonical}">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url}/images/og/${og}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(alts[og])}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="96x96" href="${base}favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..700&family=Sansita:wght@800&display=swap">
<link rel="stylesheet" href="${base}css/style.css">
<script>document.documentElement.classList.add('js')</script>
<script src="${base}js/site.js" defer></script>
${index ? `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="logo" href="${home}">${logo('Atlas Uganda Explorers, home')}</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu>Menu</button>
  <nav id="menu" aria-label="Main">
    ${nav.map(([u, t]) => `<a href="${base}${u}"${u === url ? ' aria-current="page"' : ''}>${t}</a>`).join('\n    ')}
    <a class="btn dark" href="${wa('Hello Atlas Uganda Explorers, I would like to book a tour.')}" target="_blank" rel="noopener">${icon('chat')}WhatsApp us</a>
  </nav>
</div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap">
  <div><a class="logo" href="${home}">${logo("Atlas Uganda Explorers, Gateway to Nature's Wonders")}</a>
  <address><h2>Visit us</h2><p>${site.street}, ${site.city}, Uganda</p><p>${site.landmark}</p><h2>Talk to us</h2><a href="tel:+${site.phoneRaw}">${site.phone}</a><a href="mailto:${site.email}">${site.email}</a>${site.social.map((s) => `<a href="${s}" rel="noopener">${new URL(s).hostname.replace('www.', '')}</a>`).join('')}</address></div>
  <nav class="trips" aria-label="Trips"><h2>Trips</h2><div>${packages.map((p) => `<a href="${base}${pkgUrl(p)}">${e(p.card)}</a>`).join('')}</div></nav>
  <nav aria-label="Company"><h2>Company</h2>${nav.map(([u, t]) => `<a href="${base}${u}">${t}</a>`).join('')}</nav>
</div><p class="wrap fine">© <span data-year>2026</span> ${site.name}. Prices are in US dollars.</p></footer>
</body>
</html>
`;
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), html);
  if (index) pages.push({ canonical, title, desc, og });
}
const crumbNav = (items) => `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([t, u]) => (u === undefined ? `<span aria-current="page">${e(t)}</span>` : `<a href="${u}">${e(t)}</a>`)).join('<i>/</i>')}</nav>`;
const headBand = (title, text, crumb) => `<section class="head"><div class="wrap">${crumbNav([['Home', base || './'], [crumb]])}<div class="head-in"><h1>${title}</h1><p class="lead">${text}</p></div></div></section>`;
const whoOptions = [['', 'with anyone'], ['solo', 'alone or as two'], ['friends', 'with friends'], ['family', 'with family'], ['company', 'with my company']];

const catOptions = [['', 'to see everything'], ['nature', 'the Nile and nature'], ['culture', 'culture and heritage'], ['family', 'an easy family day'], ['group', 'adventure or team days']];
const choice = (name, label, options) => `<label for="f-${name}">${label}</label><span class="pick"><select id="f-${name}" name="${name}">${options.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>${icon('down')}</span>`;
const finder = (attrs, extra = '') => `<form class="finder" action="tours" method="get" ${attrs}>${choice('who', "I'm travelling", whoOptions)}${choice('cat', "and I'd like", catOptions)}${extra}</form>`;

/* ---------- home ---------- */
base = '';
const pick = (s) => packages.find((p) => p.slug === s);
page({
  file: 'index.html', og: 'river-tubing',
  title: 'Jinja Tours, Nile Rafting & Family Trips | Atlas Uganda Explorers',
  desc: `Tours in Jinja, Uganda from US$10: Source of the Nile cruises, white water rafting, Busowoko Falls, family days and team building. See all ${packages.length} packages and prices.`,
  ld: [{ '@type': 'WebSite', '@id': site.url + '/#website', url: site.url + '/', name: site.name, publisher: { '@id': orgId } },
    { '@type': 'ItemList', name: 'Tour packages in Jinja, Uganda', numberOfItems: packages.length, itemListElement: packages.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${site.url}/${pkgUrl(p)}` })) }],
  body: `<section class="hero"><div class="wrap head-in"><h1>Jinja, where<br> the Nile begins</h1><p class="lead">Float it, raft it, cruise it or stand under it. ${packages.length} trips with local guides, from US$10.</p></div>
  <div class="hero-pic">${pic('river-tubing', { eager: true })}<svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1440V34C1290 84 1130 12 940 30S610 92 420 62 130 14 0 52Z"/></svg></div>
  <div class="wrap">${finder('data-filters data-jump="#trips"', `<button class="btn" type="submit" data-show>Show trips</button>`)}</div>
</section>
<section class="band" id="trips"><div class="wrap">
  <div class="title"><h2>Pick your day out</h2><p><span role="status" data-count>All ${packages.length} trips. Prices in US dollars.</span> <button class="link" type="button" data-reset hidden>Show all ${packages.length}</button></p></div>
  <div class="cards" data-cards>${homeOrder.map((s) => card(pick(s))).join('')}</div>
  <p class="lead" data-empty hidden>No listed trip fits both choices. We also plan custom days, so <a href="contact">tell us what you have in mind</a>.</p>
</div></section>
<section class="river band" id="river"><div class="wrap">
  <div><h2>Follow the river</h2><p class="lead">Our trips stop along the Nile from the lake to the falls. Choose a place to see which trips go there.</p>
    <div class="stops"><svg viewBox="0 0 120 480" aria-hidden="true">${['0', '-13', '-4', '6', '14'].map((x, i) => `<path${i ? ` class="flow" transform="translate(${x})"` : ''} d="M60 0C60 18 35 28 35 48S85 124 85 144 35 220 35 240 85 316 85 336 35 412 35 432 52 468 56 480"/>`).join('')}</svg>
    ${places.map((pl) => { const n = packages.filter((p) => p.items.some((i) => pl.match.test(i))).length; return `<a href="#${pl.id}" data-stop><b>${pl.name}</b><span>${n} ${n === 1 ? 'trip' : 'trips'}</span></a>`; }).join('\n    ')}</div></div>
  <div class="panels">${places.map((pl) => `<article id="${pl.id}">${pic(pl.img, { sizes: '(max-width:900px) 92vw, 600px' })}<h3>${pl.name}</h3><p>${pl.text}</p><div class="row">${packages.filter((p) => p.items.some((i) => pl.match.test(i))).map((p) => `<a class="pill" href="${pkgUrl(p)}">${e(p.card)} <b>${usd(p.price)}</b></a>`).join('')}</div></article>`).join('')}</div>
</div></section>
<section class="team"><div>${pic('team-tug-of-war', { sizes: '(max-width:900px) 100vw, 50vw' })}</div>
  <div><h2>Get the whole office pulling</h2><p class="lead">Return transport, an instructor, team activities, lunch outdoors and a surprise gift for everyone. For companies, NGOs, banks and institutions.</p><p class="big">${usd(pick('corporate-team-building').price)}</p><p>We confirm the group size this covers in your quote.</p><a class="btn dark" href="packages/corporate-team-building">See the team day</a></div>
</section>
<section class="band"><div class="wrap two">
  <div><h2>We live here. Let us show you round.</h2><p class="lead">Atlas Uganda Explorers is based in Jinja City, with nearly a decade of trips across Uganda and East Africa. We plan for individuals, couples, families and organisations, and shape each trip to the people on it.</p><p class="lead">Come and find us in the Royal Park Hotel Building, opposite Jinja Central Market.</p><a class="more" href="about">More about us ${icon('arrow')}</a></div>
  <div class="shot">${pic('guide-and-guest', { sizes: '(max-width:900px) 92vw, 580px' })}</div>
</div></section>
<section class="band tint"><div class="wrap two start"><div><h2>Good to know before you go</h2><a class="more" href="faq">All questions ${icon('arrow')}</a></div>${faqBlock([2, 0, 1, 4, 7].map((i) => faqs[i]))}</div></section>
<section class="dusk" id="book"><div class="dusk-pic">${pic('river-sunset', { alt: '' })}</div><div class="wrap band two">
  <div><h2>When are you coming?</h2><p class="lead">Send your dates and group size. We reply with the price and what is included.</p></div>
  ${bookForm()}
</div></section>`,
});

/* ---------- tours ---------- */
const eco = packages.filter((p) => p.slug.startsWith('eco-'));
const ecoRows = [...new Set(eco.flatMap((p) => p.items))].filter((i) => !/fees|Transportation/.test(i));
page({
  file: 'tours.html', og: 'nile-boat',
  title: 'Jinja Tour Packages and Prices | Atlas Uganda Explorers',
  desc: `Compare ${packages.length} tour packages in Jinja, Uganda, from US$10 to US$350 plus team building. Nile cruises, rafting, waterfalls, culture and family days.`,
  ld: [crumbs([['Home', ''], ['Trips and prices', 'tours']]), { '@type': 'ItemList', name: 'Tour packages and prices', itemListElement: packages.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.url}/${pkgUrl(p)}`, name: p.name })) }],
  body: `${headBand('Trips and prices', `${packages.length} trips in and around Jinja. Prices start at US$10 per person, and family trips start at US$300 per family.`, 'Trips and prices')}
<section class="band"><div class="wrap">
  ${finder('data-filters hidden', `<label for="f-sort">Show</label><span class="pick"><select id="f-sort" name="sort"><option value="">all as listed</option><option value="low">lowest price first</option><option value="high">highest price first</option></select>${icon('down')}</span>`)}
  <div class="title"><h2>All our trips</h2><p><span role="status" data-count>All ${packages.length} trips. Prices in US dollars.</span> <button class="link" type="button" data-reset hidden>Show all ${packages.length}</button></p></div>
  <div class="cards" data-cards>${packages.map((p) => card(p, true)).join('')}</div>
  <p class="lead" data-empty hidden>No listed trip fits both choices. We also plan custom days, so <a href="contact">tell us what you have in mind</a>.</p>
</div></section>
<section class="band tint" id="compare"><div class="wrap">
  <div class="title"><h2>Compare the eco-adventure packages</h2><p>All three include the Nile and Lake Victoria cruises, Busowoko Falls and tubing.</p></div>
  <div class="scroll"><table><thead><tr><th scope="col">Included</th>${eco.map((p) => `<th scope="col"><a href="${pkgUrl(p)}">${p.card.replace('Eco-Adventure ', '')}</a><br>${usd(p.price)}</th>`).join('')}</tr></thead><tbody>${ecoRows.map((r) => `<tr><th scope="row">${e(r)}</th>${eco.map((p) => `<td>${p.items.includes(r) ? `<span class="yes">${icon('check')}<span class="sr">Yes</span></span>` : '<span class="no">No</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
</div></section>
<section class="band" id="beyond-jinja"><div class="wrap">
  <div class="title"><h2>Beyond Jinja</h2><p>These trips are planned around your dates, group size and budget. Ask for a quote.</p></div>
  <div class="trio">
    <article id="sipi-falls"><div class="shot">${pic('sipi-falls-guide', { sizes: '(max-width:860px) 92vw, 400px' })}</div><h3>Sipi Falls</h3><p>Hike to the three waterfalls of Sipi on the slopes of Mount Elgon. Add a coffee tour, caves, the King's Viewpoint over the Karamoja plains, or abseiling on the highest fall.</p></article>
    <article id="mount-elgon"><div class="shot">${pic('sipi-falls-banner', { sizes: '(max-width:860px) 92vw, 400px' })}</div><h3>Mount Elgon</h3><p>Guided hiking and summit expeditions with camping, wildlife and mountain views around Kapchorwa.</p></article>
    <article id="activities"><div class="shot">${pic('kayaking', { sizes: '(max-width:860px) 92vw, 400px' })}</div><h3>More in Jinja</h3><p>Ask us to add bungee jumping, kayaking, horse riding, jet skiing, sport fishing, a water slide, tubing in white water, or a getaway to Samuka Island.</p></article>
  </div>
  <a class="btn dark" href="${wa('Hello Atlas Uganda Explorers, I would like a customised itinerary and quote.')}" target="_blank" rel="noopener">Request a custom quote</a>
</div></section>
${contactBand('Not sure which one?', 'Tell us who is coming and how much time you have. We will suggest a package.')}`,
});

/* ---------- package pages ---------- */
base = '../';
for (const p of packages) {
  const cat = catName(p.cat);
  const stops = places.filter((pl) => p.items.some((i) => pl.match.test(i)));
  const what = p.unit ? `costs ${priceText(p)}` : `costs ${usd(p.price)}`;
  const qs = [
    [`How much does the ${p.name} cost?`, `The ${p.name} ${what}.${p.min ? (p.minSoft ? ` We recommend a group of at least ${p.min}.` : ` The minimum is ${p.min} guests.`) : ''}${p.unit ? '' : ' Tell us how many people are coming and we will confirm the group size this price covers.'}`],
    [p.label === 'Included' ? 'What is included?' : 'What will we do?', `${p.label === 'Included' ? 'The package includes' : 'The highlights are'}: ${list(p.items.map((i) => (/^(Source|Lake|Busowoko|Busoga|Gogolo|Uganda|New Nile|Nalubaale|Itanda|Jinja)/.test(i) ? i : i.charAt(0).toLowerCase() + i.slice(1))))}.`],
    ...(p.billMin ? [[`Can we book with fewer than ${p.min} people?`, `Yes. A smaller group can book by paying the equivalent of ${p.min} guests, which is ${usd(p.min * p.price)}.`]] : []),
    ...(p.transport ? [['Is transport included?', p.slug === 'white-water-rafting' ? 'Yes. We take you to the starting point and return you to your hotel.' : 'Yes. Transport is part of this package. Tell us where you are staying when you book.']] : []),
  ];
  const related = [...packages.filter((q) => q !== p && q.cat === p.cat), ...packages.filter((q) => q.cat !== p.cat && q.who.some((w) => p.who.includes(w)))].slice(0, 3);
  const shortTitle = p.name.replace(/ (Package)$/, '');
  const t = `${shortTitle}, ${usd(p.price)}`;
  const og = p.imgs?.[0] || 'guide-and-guest';
    page({
    file: `packages/${p.slug}.html`, og,
    title: t.length <= 48 ? `${t} | Atlas Uganda` : t,
    desc: `${p.intro} ${lead(priceText(p))}${p.min && !p.minSoft ? `, minimum ${p.min} guests` : ''}. Book on WhatsApp.`,
    ld: [crumbs([['Home', ''], ['Trips and prices', 'tours'], [p.name, pkgUrl(p)]]),
      { '@type': 'TouristTrip', '@id': `${site.url}/${pkgUrl(p)}#trip`, name: p.name, description: `${p.intro} ${p.about}`, url: `${site.url}/${pkgUrl(p)}`, touristType: cat.name, ...(p.imgs ? { image: p.imgs.map((i) => `${site.url}/images/og/${i}.jpg`) } : {}), provider: { '@id': orgId },
        itinerary: { '@type': 'ItemList', itemListElement: p.items.map((name, i) => ({ '@type': 'ListItem', position: i + 1, name })) },
        offers: { '@type': 'Offer', price: p.price, priceCurrency: 'USD', url: `${site.url}/${pkgUrl(p)}`, seller: { '@id': orgId }, ...(p.unit ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: p.price, priceCurrency: 'USD', unitText: p.unit === 'per family' ? 'family' : 'person' } } : {}), ...(p.min && !p.minSoft ? { eligibleQuantity: { '@type': 'QuantitativeValue', minValue: p.min, unitText: 'guests' } } : {}) } },
      faqLd(qs)],
    body: `<section class="head trip-head ${p.words ? p.tone : 'has-pics'}"><div class="wrap">${crumbNav([['Home', '../'], ['Trips and prices', '../tours'], [p.card]])}<div class="head-in"><h1>${e(p.name)}</h1><p class="price"><strong>${usd(p.price)}</strong>${unitText(p)}${noteText(p) ? `<br>${noteText(p)}` : ''}</p><a class="btn dark jump" href="#book">Book this trip</a></div></div></section>
${p.words ? '' : `<div class="wrap gallery n${p.imgs.length}">${p.imgs.map((i, n) => `<div>${pic(i, { eager: n === 0, sizes: n ? '(max-width:900px) 46vw, 400px' : '(max-width:900px) 92vw, 800px' })}</div>`).join('')}</div>`}
<section class="band"><div class="wrap trip">
  <div>
    <p class="about"><b>${e(p.intro)}</b> ${e(p.about)}</p>
    <h2>${p.label === 'Included' ? `What ${usd(p.price)} covers` : p.label}</h2>
    <ul class="rules${p.items.length > 5 ? ' split' : ''}">${p.items.map((i) => `<li>${e(i)}</li>`).join('')}</ul>
    ${p.note ? `<p class="note"><b>Good to know.</b> ${e(p.note)}</p>` : ''}
    ${p.extra ? `<h2>${e(p.extra.title)}</h2><p>${e(p.extra.text)}</p><ul class="rules split">${p.extra.items.map((i) => `<li>${e(i)}</li>`).join('')}</ul>` : ''}
    ${stops.length ? `<h2>Where it stops</h2><ul class="where">${stops.map((pl) => `<li><a href="../#${pl.id}">${pl.name}</a><span>${pl.short || pl.text}</span></li>`).join('')}</ul>` : ''}
    <h2>Questions about this trip</h2>${faqBlock(qs)}
  </div>
  <aside id="book"><h2>Book this trip</h2>${bookForm(p)}</aside>
</div></section>
<section class="band tint"><div class="wrap"><div class="title"><h2>You may also like</h2><a class="more" href="../tours">All trips ${icon('arrow')}</a></div><div class="cards three">${related.map((q) => card(q)).join('')}</div></div></section>`,
  });
}

/* ---------- services ---------- */
base = '';
const services = [
  ['family-and-group-tours', 'Family and group tours', 'Itineraries for families and groups of all sizes, arranged so that everyone has something to enjoy.', 'boat-guests', 'tours?who=family', 'See family tours'],
  ['custom-itineraries', 'Custom itineraries and quotes', 'Tell us your dates, interests and budget. We prepare a travel itinerary and a quote for you, in Jinja or further across Uganda.', 'nile-jetty', 'contact', 'Request an itinerary'],
  ['shuttle', 'Shuttle services', 'Transport for individuals and groups. Send us the pick-up point, destination, date and number of passengers for a quote.', 'words:sky:Tell us where from, where to and how many.', 'contact', 'Ask for a shuttle quote'],
  ['team-building', 'Corporate team building', 'A day of structured activities with a professional instructor, outdoor lunch and return transport.', 'team-game', 'packages/corporate-team-building', 'See team building'],
  ['couples', 'Honeymoon and couple trips', 'Quiet cruises, sunsets and time together for honeymoons and anniversaries.', 'sunset-couple', 'contact', 'Plan a couple trip'],
  ['guided-tours', 'Guided tours and safaris', 'Tours with knowledgeable guides, from Jinja to destinations across Uganda.', 'guide-and-guest', 'tours', 'See tours'],
  ['hotels', 'Hotel booking and reservations', 'We help you find and book a place to stay in Jinja, from budget to luxury.', 'resort-path', 'contact', 'Ask about hotels'],
  ['airport', 'Airport meet and greet', 'Someone to meet you when you land and help you start the journey.', 'words:orange:A friendly face when you land.', 'contact', 'Arrange a meeting'],
];
page({
  file: 'services.html', og: 'boat-guests',
  title: 'Travel Services in Jinja, Uganda | Atlas Uganda Explorers',
  desc: 'Family tours, custom itineraries, shuttle services, hotel booking, airport meet and greet, honeymoons and corporate team building from Jinja, Uganda.',
  ld: [crumbs([['Home', ''], ['Services', 'services']]), ...services.map(([id, name, description]) => ({ '@type': 'Service', '@id': `${site.url}/services#${id}`, name, description, provider: { '@id': orgId }, areaServed: { '@type': 'Country', name: 'Uganda' } }))],
  body: `${headBand('Travel services in Jinja', 'Alongside our tour packages, we handle transport, hotels, airport arrivals and trips planned from scratch.', 'Services')}
<section class="band"><div class="wrap svcs">${services.map(([id, n, t, im, u, l]) => `<article id="${id}"><div class="shot">${im.startsWith('words:') ? `<span class="words ${im.split(':')[1]}">${im.split(':')[2]}</span>` : pic(im, { sizes: '(max-width:860px) 92vw, 600px' })}</div><div><h2>${n}</h2><p>${t}</p><a class="more" href="${u}">${l} ${icon('arrow')}</a></div></article>`).join('')}</div></section>
${contactBand('Need several of these?', 'One message is enough. Tell us the whole plan and we will quote for it together.')}`,
});

/* ---------- about ---------- */
page({
  file: 'about.html', og: 'guide-and-guest',
  title: 'About Atlas Uganda Explorers | Tour Company in Jinja',
  desc: 'Atlas Uganda Explorers is a tour and travel company based in Jinja City, with nearly a decade of experience across Uganda and East Africa.',
  ld: [crumbs([['Home', ''], ['About', 'about']])],
  body: `${headBand('A Jinja company, showing you Jinja', 'Atlas Uganda Explorers is a full-service tour and travel company based in Jinja City, with nearly a decade of experience across Uganda and East Africa.', 'About')}
<section class="band"><div class="wrap two"><div class="shot">${pic('sipi-falls-banner', { sizes: '(max-width:860px) 92vw, 520px' })}</div><div><h2>What we do</h2><p>We were set up to show visitors Uganda's culture, nature and communities. Today we host local and international travellers: individuals, couples, families, students, faith groups and companies.</p><p>Each trip is planned around the people on it. You can choose one of our ${packages.length} packages, or ask for an itinerary of your own.</p><a class="more" href="tours">See trips and prices ${icon('arrow')}</a></div></div></section>
<section class="band deep"><div class="wrap"><p class="mission">Our mission is to provide authentic, memorable and responsible tourism experiences that celebrate Uganda's natural beauty and cultural heritage while contributing to local conservation and community development.</p></div></section>
<section class="band"><div class="wrap"><h2>What we stand for</h2><div class="trio">
<article><div class="shot">${pic('source-of-the-nile', { sizes: '(max-width:860px) 92vw, 400px' })}</div><h3>Authentic experiences</h3><p>Trips that connect you with Uganda's people, culture and landscapes.</p></article>
<article><div class="shot">${pic('falls-bridge', { sizes: '(max-width:860px) 92vw, 400px' })}</div><h3>Responsible tourism</h3><p>Care for the environment and support for the communities we visit.</p></article>
<article><div class="shot">${pic('team-group', { sizes: '(max-width:860px) 92vw, 400px' })}</div><h3>Excellence</h3><p>Attention to the details, so that your day runs smoothly.</p></article></div></div></section>
${contactBand('Come and see us', `Our office is in the Royal Park Hotel Building on Kutch Road East, opposite Jinja Central Market.`)}`,
});

/* ---------- faq ---------- */
page({
  file: 'faq.html', og: 'nile-boat',
  title: 'Jinja Tour Questions: Prices, Booking, Transport | Atlas Uganda',
  desc: 'Answers about tours in Jinja, Uganda: what they cost, how to book, minimum group sizes, transport, family packages, team building and custom trips.',
  ld: [crumbs([['Home', ''], ['Questions', 'faq']]), faqLd(faqs)],
  body: `${headBand('Questions about touring Jinja', 'Short answers on prices, booking, group sizes and transport.', 'Questions')}
<section class="band"><div class="wrap qa">${faqs.map(([q, a]) => `<article><h2>${e(q)}</h2><p>${e(a)}</p></article>`).join('')}</div></section>
${contactBand('Is your question missing?', 'Ask us on WhatsApp, by phone or by email.')}`,
});

/* ---------- contact ---------- */
page({
  file: 'contact.html', og: 'nile-jetty',
  title: 'Contact Atlas Uganda Explorers in Jinja, Uganda',
  desc: `Call or WhatsApp ${site.phone}, email us, or visit our office opposite Jinja Central Market to plan your tour.`,
  ld: [crumbs([['Home', ''], ['Contact', 'contact']])],
  body: `${headBand('Contact us', 'WhatsApp or a call is the simplest way to plan a tour. Give us your dates and group size to begin.', 'Contact')}
<section class="band"><div class="wrap two start"><div class="ways">
<a href="${wa('Hello Atlas Uganda Explorers, I would like to plan a trip.')}" target="_blank" rel="noopener">${icon('chat')}<span><b>WhatsApp</b>${site.phone}</span></a>
<a href="tel:+${site.phoneRaw}">${icon('phone')}<span><b>Call</b>${site.phone}</span></a>
<a href="mailto:${site.email}">${icon('mail')}<span><b>Email</b>${site.email}</span></a>
<a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent('Royal Park Hotel, Kutch Road East, Jinja, Uganda')}" target="_blank" rel="noopener">${icon('pin')}<span><b>Office, open in Google Maps</b>${site.street}, ${site.city}. ${site.landmark}.</span></a></div>
<form class="book write" data-contact data-email="${site.email}" data-wa="${site.phoneRaw}" action="https://wa.me/${site.phoneRaw}" method="get" target="_blank"><h2>Plan a trip</h2>
<label for="c-name">Your name</label><input id="c-name" autocomplete="name" required>
<label for="c-pkg">What interests you?</label><select id="c-pkg"><option>I am not sure yet</option>${packages.map((p) => `<option>${e(p.name)}</option>`).join('')}<option>Sipi Falls or Mount Elgon</option><option>Custom itinerary</option><option>Shuttle service</option><option>Hotel booking</option><option>Airport meet and greet</option></select>
<div class="pair"><div><label for="c-date">Date, if you know it</label><input id="c-date" type="date"></div><div><label for="c-n">Number of people</label><input id="c-n" type="number" min="1" max="500" inputmode="numeric"></div></div>
<label for="c-msg">Message</label><textarea id="c-msg" name="text" rows="4"></textarea>
<div class="row"><button class="btn" type="submit" value="wa">${icon('chat')}Send on WhatsApp</button><button class="btn line needs-js" type="submit" value="mail" hidden>${icon('mail')}Send by email</button></div>
<p class="fine">This opens WhatsApp or your email app with the message ready to send.</p></form></div></section>`,
});

base = '/';
page({ file: '404.html', index: false, title: 'Page not found | Atlas Uganda Explorers', desc: 'This page does not exist.',
  body: `<section class="head lost"><div class="wrap"><h1>This page is not on the map</h1><p class="lead">The link may be old. All our trips are listed in one place.</p><a class="btn dark" href="/tours">See trips and prices</a></div></section>` });

/* ---------- search files ---------- */
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map((p) => `  <url><loc>${p.canonical}</loc><image:image><image:loc>${site.url}/images/og/${p.og}.jpg</image:loc></image:image></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(root, 'robots.txt'), `# Search engines and AI assistants are welcome.
User-agent: *
Allow: /

Sitemap: ${site.url}/sitemap.xml
`);
fs.writeFileSync(path.join(root, 'llms.txt'), `# ${site.name}

> Tour and travel company in Jinja, Uganda. ${packages.length} tour packages, plus custom itineraries, shuttle services, hotel booking and airport meet and greet. Prices are in US dollars.

Contact: WhatsApp or call ${site.phone}, email ${site.email}. Office: ${site.street}, ${site.city}, Uganda. ${site.landmark}.

## Tour packages

${packages.map((p) => `- [${p.name}](${site.url}/${pkgUrl(p)}): ${priceText(p)}${p.min ? ` (${minText(p).toLowerCase()})` : ''}. ${p.intro}`).join('\n')}

## Other pages

${nav.map(([u, t]) => `- [${t}](${site.url}/${u})`).join('\n')}
`);
console.log(`Built ${pages.length + 1} pages.`);
