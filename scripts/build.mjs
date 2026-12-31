// Builds every page from data/. No dependencies: node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, categories, faqs } from '../data/site.mjs';
import { packages, places, alts } from '../data/packages.mjs';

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
  menu: '<path d="M4 8h16M4 16h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

const mark = `<svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#f28a33"/><circle cx="31" cy="17" r="7" fill="#ffe08a"/><path d="M0 26c8-3 14-1 20 1s16 2 28-2a24 24 0 0 1-48 1z" fill="#47192a"/><path d="M21 27c-6 3-1 6 4 8s7 6 2 12.800a24 24 0 0 0 14.500-7.100C40 34 27 33 27 28z" fill="#36b4e5"/><path d="M12 26V15" stroke="#47192a" stroke-width="2"/><path d="M3.500 15c3-5 14-5.500 17.500 0zM6 11c3-3.500 10-3.500 13 0z" fill="#47192a"/></svg>`;

const art = {
  market: `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of market umbrellas over stalls of produce"><rect width="400" height="300" fill="#ffc46b"/><circle cx="318" cy="66" r="34" fill="#fff0c2"/><path d="M0 190h400v110H0z" fill="#8a3b2e"/><path d="M96 100v150M286 84v170" stroke="#47192a" stroke-width="7"/><path d="M10 122c18-60 152-64 176 0z" fill="#e4572e"/><path d="M66 118c4-34 18-44 32-46 14 2 28 12 34 46z" fill="#fff4dc"/><path d="M190 106c22-68 172-70 200 0z" fill="#1e8fc0"/><path d="M254 102c4-38 20-48 36-50 14 2 30 14 36 50z" fill="#fff4dc"/><path d="M28 208h150l-12 52H42z" fill="#5e2a22"/><path d="M212 208h156l-12 52H226z" fill="#5e2a22"/><g fill="#d3dc3f"><circle cx="54" cy="202" r="14"/><circle cx="82" cy="198" r="15"/><circle cx="112" cy="200" r="15"/></g><g fill="#e4572e"><circle cx="142" cy="200" r="14"/><circle cx="238" cy="202" r="13"/><circle cx="262" cy="198" r="14"/></g><path d="M288 208c0-26 56-26 58 0z" fill="#f28a33"/></svg>`,
  community: `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of round houses under a wide tree"><rect width="400" height="300" fill="#8fd6f2"/><path d="M0 170c90-46 180-30 400-8v138H0z" fill="#7fb04a"/><path d="M0 226c120-32 260-20 400 4v70H0z" fill="#c9773c"/><path d="M300 224V108" stroke="#47192a" stroke-width="12"/><path d="M196 112c24-54 172-58 200 0zM232 78c20-34 108-36 130 0z" fill="#2f6b3a"/><path d="M52 176h92v66H52z" fill="#f3d9ae"/><path d="M34 182l64-66 64 66z" fill="#8a5a2b"/><path d="M86 204h24v38H86z" fill="#47192a"/><path d="M176 196h70v50h-70z" fill="#f3d9ae"/><path d="M162 200l49-50 49 50z" fill="#6f4520"/><path d="M200 216h20v30h-20z" fill="#47192a"/></svg>`,
  shuttle: `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a passenger van on the road"><rect width="400" height="300" fill="#8fd6f2"/><path d="M0 168c110-44 240-40 400-6v138H0z" fill="#7fb04a"/><path d="M0 222h400v78H0z" fill="#47192a"/><path d="M20 262h60M130 262h60M240 262h60M350 262h50" stroke="#ffc46b" stroke-width="6"/><path d="M70 224V118c0-14 8-22 22-22h170c18 0 28 8 38 24l22 38 18 8c8 4 12 10 12 20v38z" fill="#fff"/><path d="M70 178h278c4 4 4 8 4 14v32H70z" fill="#f28a33"/><path d="M88 114h52v44H88zM150 114h52v44h-52zM212 114h48c12 0 18 4 24 14l18 30h-90z" fill="#2b1019"/><g fill="#2b1019"><circle cx="124" cy="224" r="25"/><circle cx="296" cy="224" r="25"/></g><g fill="#f0dfe0"><circle cx="124" cy="224" r="10"/><circle cx="296" cy="224" r="10"/></g></svg>`,
  airport: `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of an aeroplane arriving at sunset"><rect width="400" height="300" fill="#f28a33"/><circle cx="290" cy="196" r="62" fill="#ffe08a"/><path d="M0 214c120-30 260-26 400 0v86H0z" fill="#47192a"/><path d="M150 300l36-74h28l36 74z" fill="#6d545c"/><path d="M200 232v14M200 258v22" stroke="#ffc46b" stroke-width="5"/><g transform="rotate(8 180 110)"><path d="M62 104c0-12 20-18 40-18h140c30 0 56 12 56 22s-20 16-50 16H96c-20 0-34-6-34-20z" fill="#fff"/><path d="M66 96L44 46h26l40 44z" fill="#36b4e5"/><path d="M160 112l-50 58h28l82-56z" fill="#36b4e5"/><path d="M170 88l-26-34h20l52 34z" fill="#d9f1fb"/><path d="M112 102h112" stroke="#2b1019" stroke-width="7" stroke-dasharray="7 9"/></g></svg>`,
  charity: `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration of a box packed with food and supplies"><rect width="400" height="300" fill="#47192a"/><circle cx="200" cy="150" r="122" fill="#f28a33"/><path d="M122 72h40v80h-40z" fill="#fff4dc"/><path d="M122 92h40v24h-40z" fill="#36b4e5"/><path d="M172 54h52v98h-52z" fill="#d3dc3f"/><path d="M182 78h32v30h-32z" fill="#fff4dc"/><circle cx="258" cy="122" r="28" fill="#e4572e"/><path d="M258 94c2-12 10-16 18-16-2 10-8 16-18 16z" fill="#2f6b3a"/><path d="M96 142h208v104H96z" fill="#c98a4b"/><path d="M200 142h104v104H200z" fill="#a86c34"/><path d="M96 142l-24 32h112l16-32zM304 142l24 32H216l-16-32z" fill="#e0a869"/></svg>`,
};

let base = '';
const pic = (name, { sizes = '100vw', alt = alts[name], cls = '', eager = false } = {}) => {
  const m = images[name];
  if (!m) throw new Error('No image: ' + name);
  const ws = m.ws, big = ws[Math.min(1, ws.length - 1)];
  return `<img${cls ? ` class="${cls}"` : ''} src="${base}images/${name}-${big}.webp" srcset="${ws.map((w) => `${base}images/${name}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${big}" height="${Math.round((big * m.h) / m.w)}" alt="${e(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
};
const media = (p, o) => (p.art ? art[p.art] : pic(p.imgs[0], o));

const card = (p) => `<article class="card" data-cat="${p.cat}" data-who="${p.who.join(' ')}" data-price="${p.price}">
  <a href="${base}${pkgUrl(p)}">
    <div class="card-pic">${media(p, { sizes: '(max-width:640px) 92vw, (max-width:1000px) 46vw, 400px' })}</div>
    <h3>${e(p.card)}</h3>
    <p>${e(p.intro)}</p>
    <div class="card-foot"><strong>${usd(p.price)}</strong><span>${p.unit || 'per booking, group size confirmed in your quote'}${p.min ? `<br>${minText(p)}` : ''}</span></div>
  </a>
</article>`;

const faqBlock = (qs) => `<div class="faq">${qs.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('')}</div>`;

const contactBand = (title, text) => `<section class="band ask"><div class="wrap ask-in">
  <h2>${title}</h2>
  <div><p>${text}</p><div class="row"><a class="btn" href="${wa('Hello Atlas Uganda Explorers, I would like to plan a trip.')}" target="_blank" rel="noopener">${icon('chat')}Chat on WhatsApp</a><a class="btn line" href="${base}contact">Other ways to reach us</a></div></div>
</div></section>`;

/* ---------- structured data ---------- */
const orgId = site.url + '/#business';
const business = {
  '@type': 'TravelAgency', '@id': orgId, name: site.name, url: site.url + '/', slogan: site.tagline,
  description: 'Tour and travel company in Jinja, Uganda, offering Nile boat cruises, white water rafting, waterfall and cultural tours, family packages, team building and customised itineraries.',
  image: `${site.url}/images/og/rafting-falls.jpg`, telephone: site.phone.replace(/ /g, ''), email: site.email,
  priceRange: `US$${Math.min(...packages.map((p) => p.price))} to US$${Math.max(...packages.map((p) => p.price))}`, currenciesAccepted: 'USD',
  address: { '@type': 'PostalAddress', streetAddress: site.street, addressLocality: site.city, addressCountry: 'UG' },
  areaServed: [{ '@type': 'City', name: 'Jinja' }, { '@type': 'Country', name: 'Uganda' }],
  ...(site.social.length ? { sameAs: site.social } : {}),
};
const crumbs = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + '/' + u })) });
const faqLd = (qs) => ({ '@type': 'FAQPage', mainEntity: qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

/* ---------- page shell ---------- */
const nav = [['tours', 'Tours and prices'], ['services', 'Services'], ['about', 'About'], ['faq', 'Questions'], ['contact', 'Contact']];
const pages = [];
function page({ file, title, desc, og = 'rafting-falls', ld = [], body, index = true }) {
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
<meta name="theme-color" content="#47192a">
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
<link rel="icon" type="image/svg+xml" href="${base}favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap">
<link rel="stylesheet" href="${base}css/style.css">
<script src="${base}js/site.js" defer></script>
${index ? `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap top-in">
  <a class="brand" href="${home}">${mark}<span>Atlas Uganda <b>Explorers</b></span></a>
  <button class="burger" type="button" popovertarget="menu" aria-label="Open menu">${icon('menu')}</button>
  <nav id="menu" popover aria-label="Main">
    <button class="burger" type="button" popovertarget="menu" popovertargetaction="hide" aria-label="Close menu">${icon('close')}</button>
    ${nav.map(([u, t]) => `<a href="${base}${u}"${u === url || (u === 'tours' && url.startsWith('packages/')) ? ' aria-current="page"' : ''}>${t}</a>`).join('\n    ')}
    <a class="btn" href="${wa('Hello Atlas Uganda Explorers, I would like to book a tour.')}" target="_blank" rel="noopener">${icon('chat')}WhatsApp us</a>
  </nav>
</div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap foot-in">
  <div><a class="brand" href="${home}">${mark}<span>Atlas Uganda <b>Explorers</b></span></a><p>${site.tagline}. A tour and travel company in Jinja, Uganda.</p></div>
  <nav aria-label="Tours"><h2>Tours</h2>${packages.map((p) => `<a href="${base}${pkgUrl(p)}">${e(p.card)}</a>`).join('')}</nav>
  <nav aria-label="Company"><h2>Company</h2>${nav.map(([u, t]) => `<a href="${base}${u}">${t}</a>`).join('')}</nav>
  <address><h2>Find us</h2><p>${site.street}, ${site.city}, Uganda</p><p>${site.landmark}</p><a href="tel:+${site.phoneRaw}">${site.phone}</a><a href="mailto:${site.email}">${site.email}</a>${site.social.map((s) => `<a href="${s}" rel="noopener">${new URL(s).hostname.replace('www.', '')}</a>`).join('')}</address>
</div><p class="wrap fine">© <span data-year>2026</span> ${site.name}. Prices are in US dollars.</p></footer>
</body>
</html>
`;
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), html);
  if (index) pages.push({ canonical, title, desc, og });
}
const crumbNav = (items) => `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([t, u]) => (u === undefined ? `<span aria-current="page">${e(t)}</span>` : `<a href="${u}">${e(t)}</a>`)).join('<i>/</i>')}</nav>`;
const headBand = (title, text, crumb) => `<section class="band plum head"><div class="wrap">${crumbNav([['Home', base || './'], [crumb]])}<h1>${title}</h1><p class="lead">${text}</p></div></section>`;
const whoOptions = [['', 'Anyone'], ['solo', 'Just me or two of us'], ['friends', 'A group of friends'], ['family', 'My family'], ['company', 'My company or organisation']];

/* ---------- home ---------- */
base = '';
const board = categories.map((c) => `<section><h3>${c.name}</h3>${packages.filter((p) => p.cat === c.id).map((p) => `<a href="${pkgUrl(p)}"><span>${e(p.card)}</span><em>${minText(p)}</em><strong>${usd(p.price)}</strong><small>${p.unit || 'ask about group size'}</small></a>`).join('')}</section>`).join('');
const pick = (s) => packages.find((p) => p.slug === s);
page({
  file: 'index.html', og: 'rafting-falls',
  title: 'Jinja Tours, Nile Rafting & Family Trips | Atlas Uganda Explorers',
  desc: `Tours in Jinja, Uganda from US$10: Source of the Nile cruises, white water rafting, Busowoko Falls, family days and team building. See all ${packages.length} packages and prices.`,
  ld: [{ '@type': 'WebSite', '@id': site.url + '/#website', url: site.url + '/', name: site.name, publisher: { '@id': orgId } },
    { '@type': 'ItemList', name: 'Tour packages in Jinja, Uganda', numberOfItems: packages.length, itemListElement: packages.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${site.url}/${pkgUrl(p)}` })) }],
  body: `<section class="hero">
  <div class="hero-pic">${pic('rafting-falls', { eager: true, sizes: '(max-width:860px) 100vw, 62vw' })}</div>
  <svg class="river" viewBox="0 0 160 800" preserveAspectRatio="none" aria-hidden="true"><path class="bank" d="M0 0h96C150 120 20 220 62 360s98 150 40 280c-22 50-34 100-20 160H0z"/><path class="water" d="M96 0C150 120 20 220 62 360s98 150 40 280c-22 50-34 100-20 160"/></svg>
  <div class="wrap hero-in"><div class="hero-text">
    <h1>Tours in Jinja, where the Nile begins</h1>
    <p class="lead">Raft the river, stand under Busowoko Falls, or walk the market with a local guide. ${packages.length} packages, from US$10 per person.</p>
    <form class="finder" action="tours" method="get">
      <label for="who">Who is travelling?</label>
      <div><select id="who" name="who">${whoOptions.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select><button class="btn" type="submit">See tours</button></div>
    </form>
  </div></div>
</section>
<section class="band"><div class="wrap">
  <div class="title"><h2>Start with one of these</h2><a class="more" href="tours">All ${packages.length} packages ${icon('arrow')}</a></div>
  <div class="cards">${['white-water-rafting', 'eco-adventure-classic', 'family-outing-resort-experience'].map((s) => card(pick(s))).join('')}</div>
</div></section>
<section class="band sun"><div class="wrap">
  <div class="title"><h2>Every tour and its price</h2><p>Prices are in US dollars. We confirm your date and what is included before you commit.</p></div>
  <div class="board">${board}</div>
</div></section>
<section class="band"><div class="wrap two top-al places-row">
  <div class="shot">${pic('source-of-the-nile', { sizes: '(max-width:860px) 92vw, 520px' })}</div>
  <div><h2>Places on our tours</h2>
    <div class="places">${places.map((pl) => { const m = packages.filter((p) => p.items.some((i) => i.includes(pl.match))); return `<div><h3>${pl.name}</h3><p>${pl.text}</p><p class="links">${m.map((p) => `<a href="${pkgUrl(p)}">${e(p.card)}</a>`).join('')}</p></div>`; }).join('')}</div>
  </div>
</div></section>
<section class="band sky"><div class="wrap two flip">
  <div class="shot wide">${pic('team-tug-of-war', { sizes: '(max-width:860px) 92vw, 620px' })}</div>
  <div><h2>Take the team to the river</h2><p>${e(pick('corporate-team-building').about)}</p><p class="big">${usd(1600)}</p><p>We confirm the group size this price covers in your quote.</p><a class="btn dark" href="packages/corporate-team-building">See team building</a></div>
</div></section>
<section class="band"><div class="wrap two">
  <div><h2>Who you travel with</h2><p>Atlas Uganda Explorers is a tour and travel company based in Jinja City, with nearly a decade of experience across Uganda and East Africa. We plan trips for individuals, couples, families and organisations, and adjust each one to the people on it.</p>
  <ol class="steps"><li><b>Tell us the plan.</b> Pick a package, a date and a group size, or describe your own idea.</li><li><b>We confirm it.</b> You get the price and what is included on WhatsApp or by email.</li><li><b>You explore.</b> Your guide meets you on the day.</li></ol><a class="more" href="about">About the company ${icon('arrow')}</a></div>
  <div class="shot">${pic('guide-and-guest', { sizes: '(max-width:860px) 92vw, 520px' })}</div>
</div></section>
<section class="band tint"><div class="wrap two narrow-r"><div><h2>Questions people ask first</h2><a class="more" href="faq">All questions ${icon('arrow')}</a></div>${faqBlock(faqs.slice(0, 5))}</div></section>
${contactBand('Tell us your dates', 'Send a message with your dates and group size. We will help you choose and confirm the price.')}`,
});

/* ---------- tours ---------- */
const eco = packages.filter((p) => p.slug.startsWith('eco-'));
const ecoRows = [...new Set(eco.flatMap((p) => p.items))].filter((i) => !/fees|Transportation/.test(i));
page({
  file: 'tours.html', og: 'nile-boat',
  title: 'Jinja Tour Packages and Prices | Atlas Uganda Explorers',
  desc: `Compare ${packages.length} tour packages in Jinja, Uganda, from US$10 to US$350 plus team building. Nile cruises, rafting, waterfalls, culture and family days.`,
  ld: [crumbs([['Home', ''], ['Tours and prices', 'tours']]), { '@type': 'ItemList', name: 'Tour packages and prices', itemListElement: packages.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${site.url}/${pkgUrl(p)}`, name: p.name })) }],
  body: `${headBand('Tours and prices', `${packages.length} packages in and around Jinja. Prices start at US$10 per person, and family packages start at US$300 per family.`, 'Tours and prices')}
<section class="band"><div class="wrap">
  <form class="filters" data-filters hidden>
    <fieldset><legend>Type of tour</legend><div class="chips"><label><input type="radio" name="cat" value="" checked><span>All</span></label>${categories.map((c) => `<label><input type="radio" name="cat" value="${c.id}"><span>${c.short}</span></label>`).join('')}</div></fieldset>
    <div><label for="f-who">Who is travelling?</label><select id="f-who" name="who">${whoOptions.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>
    <div><label for="f-sort">Order</label><select id="f-sort" name="sort"><option value="">As listed</option><option value="low">Lowest price first</option><option value="high">Highest price first</option></select></div>
    <p role="status" data-count></p>
  </form>
  <h2 class="sr">All packages</h2>
  <div class="cards" data-cards>${packages.map(card).join('')}</div>
  <p class="empty" data-empty hidden>No package matches both choices. <button type="button" data-reset>Show all packages</button></p>
</div></section>
<section class="band tint" id="compare"><div class="wrap">
  <div class="title"><h2>Compare the eco-adventure packages</h2><p>All three include the Nile and Lake Victoria cruises, Busowoko Falls and tubing.</p></div>
  <div class="scroll"><table><thead><tr><th scope="col">Included</th>${eco.map((p) => `<th scope="col"><a href="${pkgUrl(p)}">${p.card.replace('Eco-Adventure ', '')}</a><br>${usd(p.price)}</th>`).join('')}</tr></thead><tbody>${ecoRows.map((r) => `<tr><th scope="row">${e(r)}</th>${eco.map((p) => `<td>${p.items.includes(r) ? `<span class="yes">${icon('check')}<span class="sr">Yes</span></span>` : '<span class="no">No</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
</div></section>
<section class="band" id="beyond-jinja"><div class="wrap">
  <div class="title"><h2>Beyond Jinja and made to order</h2><p>These trips are planned around your dates, group size and budget. Ask for a quote.</p></div>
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
  const quoteMsg = `Hello Atlas Uganda Explorers, I would like to book: ${p.name} (${priceText(p)}).`;
  page({
    file: `packages/${p.slug}.html`, og,
    title: t.length <= 48 ? `${t} | Atlas Uganda` : t,
    desc: `${p.intro} ${lead(priceText(p))}${p.min && !p.minSoft ? `, minimum ${p.min} guests` : ''}. Book on WhatsApp.`,
    ld: [crumbs([['Home', ''], ['Tours and prices', 'tours'], [p.name, pkgUrl(p)]]),
      { '@type': 'TouristTrip', '@id': `${site.url}/${pkgUrl(p)}#trip`, name: p.name, description: `${p.intro} ${p.about}`, url: `${site.url}/${pkgUrl(p)}`, touristType: cat.name, ...(p.imgs ? { image: p.imgs.map((i) => `${site.url}/images/og/${i}.jpg`) } : {}), provider: { '@id': orgId },
        itinerary: { '@type': 'ItemList', itemListElement: p.items.map((name, i) => ({ '@type': 'ListItem', position: i + 1, name })) },
        offers: { '@type': 'Offer', price: p.price, priceCurrency: 'USD', url: `${site.url}/${pkgUrl(p)}`, seller: { '@id': orgId }, ...(p.unit ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: p.price, priceCurrency: 'USD', unitText: p.unit === 'per family' ? 'family' : 'person' } } : {}), ...(p.min && !p.minSoft ? { eligibleQuantity: { '@type': 'QuantitativeValue', minValue: p.min, unitText: 'guests' } } : {}) } },
      faqLd(qs)],
    body: `<section class="band plum head ${p.art ? 'art-head' : 'pkg-head'}"><div class="wrap">${p.art ? '<div>' : ''}${crumbNav([['Home', '../'], ['Tours and prices', '../tours'], [p.card]])}<h1>${e(p.name)}</h1><p class="lead">${e(p.intro)}</p>${p.art ? `</div><div class="shot">${art[p.art]}</div>` : ''}</div></section>
${p.art ? '' : `<div class="wrap gallery n${p.imgs.length}">${p.imgs.map((i, n) => `<div class="shot">${pic(i, { eager: n === 0, sizes: n ? '(max-width:860px) 46vw, 320px' : '(max-width:860px) 92vw, 800px' })}</div>`).join('')}</div>`}
<section class="band"><div class="wrap pkg">
  <div class="pkg-text">
    <p class="about">${e(p.about)}</p>
    <h2>${p.label}</h2>
    <ul class="ticks">${p.items.map((i) => `<li>${icon('check')}${e(i)}</li>`).join('')}</ul>
    ${p.note ? `<p class="note"><b>Good to know.</b> ${e(p.note)}</p>` : ''}
    ${p.extra ? `<h2>${e(p.extra.title)}</h2><p>${e(p.extra.text)}</p><ul class="ticks">${p.extra.items.map((i) => `<li>${icon('pin')}${e(i)}</li>`).join('')}</ul>` : ''}
    <h2>Questions about this tour</h2>${faqBlock(qs)}
  </div>
  <aside class="book"><form action="https://wa.me/${site.phoneRaw}" method="get" target="_blank" data-book data-name="${e(p.name)}" data-price="${p.price}" data-unit="${p.unit}" data-min="${p.min && !p.minSoft ? p.min : ''}" data-bill="${p.billMin ? 1 : ''}">
    <h2>Book this tour</h2>
    <p class="price"><strong>${usd(p.price)}</strong> ${p.unit}</p>${p.min ? `<p class="min">${minText(p)}</p>` : ''}
    <input type="hidden" name="text" value="${e(quoteMsg)}">
    <div class="needs-js" hidden><label for="b-date">Date</label><input id="b-date" type="date">
    <label for="b-n">Number of people</label><input id="b-n" type="number" inputmode="numeric" min="1" max="500" value="${p.min || (p.unit ? 2 : 20)}">
    <p class="total" role="status" data-total></p></div>
    <button class="btn" type="submit">${icon('chat')}Send request on WhatsApp</button>
    <p class="fine">This opens WhatsApp with your request written out. Nothing is booked until we confirm.</p>
    <a href="mailto:${site.email}?subject=${encodeURIComponent('Booking request: ' + p.name)}">Email us instead</a>
  </form></aside>
</div></section>
<section class="band tint"><div class="wrap"><div class="title"><h2>You may also like</h2><a class="more" href="../tours">All packages ${icon('arrow')}</a></div><div class="cards">${related.map(card).join('')}</div></div></section>`,
  });
}

/* ---------- services ---------- */
base = '';
const services = [
  ['family-and-group-tours', 'Family and group tours', 'Itineraries for families and groups of all sizes, arranged so that everyone has something to enjoy.', 'boat-guests', 'tours?who=family', 'See family tours'],
  ['custom-itineraries', 'Custom itineraries and quotes', 'Tell us your dates, interests and budget. We prepare a travel itinerary and a quote for you, in Jinja or further across Uganda.', 'nile-jetty', 'contact', 'Request an itinerary'],
  ['shuttle', 'Shuttle services', 'Transport for individuals and groups. Send us the pick-up point, destination, date and number of passengers for a quote.', 'art:shuttle', 'contact', 'Ask for a shuttle quote'],
  ['team-building', 'Corporate team building', 'A day of structured activities with a professional instructor, outdoor lunch and return transport.', 'team-game', 'packages/corporate-team-building', 'See team building'],
  ['couples', 'Honeymoon and couple trips', 'Quiet cruises, sunsets and time together for honeymoons and anniversaries.', 'sunset-couple', 'contact', 'Plan a couple trip'],
  ['guided-tours', 'Guided tours and safaris', 'Tours with knowledgeable guides, from Jinja to destinations across Uganda.', 'guide-and-guest', 'tours', 'See tours'],
  ['hotels', 'Hotel booking and reservations', 'We help you find and book a place to stay in Jinja, from budget to luxury.', 'resort-path', 'contact', 'Ask about hotels'],
  ['airport', 'Airport meet and greet', 'Someone to meet you when you land and help you start the journey.', 'art:airport', 'contact', 'Arrange a meeting'],
];
page({
  file: 'services.html', og: 'boat-guests',
  title: 'Travel Services in Jinja, Uganda | Atlas Uganda Explorers',
  desc: 'Family tours, custom itineraries, shuttle services, hotel booking, airport meet and greet, honeymoons and corporate team building from Jinja, Uganda.',
  ld: [crumbs([['Home', ''], ['Services', 'services']]), ...services.map(([id, name, description]) => ({ '@type': 'Service', '@id': `${site.url}/services#${id}`, name, description, provider: { '@id': orgId }, areaServed: { '@type': 'Country', name: 'Uganda' } }))],
  body: `${headBand('Travel services in Jinja', 'Alongside our tour packages, we handle transport, hotels, airport arrivals and trips planned from scratch.', 'Services')}
<section class="band"><div class="wrap svcs">${services.map(([id, n, t, im, u, l]) => `<article id="${id}"><div class="shot">${im.startsWith('art:') ? art[im.slice(4)] : pic(im, { sizes: '(max-width:860px) 92vw, 600px' })}</div><div><h2>${n}</h2><p>${t}</p><a class="more" href="${u}">${l} ${icon('arrow')}</a></div></article>`).join('')}</div></section>
${contactBand('Need several of these?', 'One message is enough. Tell us the whole plan and we will quote for it together.')}`,
});

/* ---------- about ---------- */
page({
  file: 'about.html', og: 'guide-and-guest',
  title: 'About Atlas Uganda Explorers | Tour Company in Jinja',
  desc: 'Atlas Uganda Explorers is a tour and travel company based in Jinja City, with nearly a decade of experience across Uganda and East Africa.',
  ld: [crumbs([['Home', ''], ['About', 'about']])],
  body: `${headBand('A Jinja company, showing you Jinja', 'Atlas Uganda Explorers is a full-service tour and travel company based in Jinja City, with nearly a decade of experience across Uganda and East Africa.', 'About')}
<section class="band"><div class="wrap two"><div class="shot">${pic('sipi-falls-banner', { sizes: '(max-width:860px) 92vw, 520px' })}</div><div><h2>What we do</h2><p>We were set up to show visitors Uganda's culture, nature and communities. Today we host local and international travellers: individuals, couples, families, students, faith groups and companies.</p><p>Each trip is planned around the people on it. You can choose one of our ${packages.length} packages, or ask for an itinerary of your own.</p><a class="more" href="tours">See tours and prices ${icon('arrow')}</a></div></div></section>
<section class="band sun"><div class="wrap"><p class="mission">Our mission is to provide authentic, memorable and responsible tourism experiences that celebrate Uganda's natural beauty and cultural heritage while contributing to local conservation and community development.</p></div></section>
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
<section class="band"><div class="wrap two top-al"><div class="ways">
<a href="${wa('Hello Atlas Uganda Explorers, I would like to plan a trip.')}" target="_blank" rel="noopener">${icon('chat')}<span><b>WhatsApp</b>${site.phone}</span></a>
<a href="tel:+${site.phoneRaw}">${icon('phone')}<span><b>Call</b>${site.phone}</span></a>
<a href="mailto:${site.email}">${icon('mail')}<span><b>Email</b>${site.email}</span></a>
<a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent('Royal Park Hotel, Kutch Road East, Jinja, Uganda')}" target="_blank" rel="noopener">${icon('pin')}<span><b>Office, open in Google Maps</b>${site.street}, ${site.city}. ${site.landmark}.</span></a></div>
<form class="write" data-contact data-email="${site.email}" data-wa="${site.phoneRaw}" action="https://wa.me/${site.phoneRaw}" method="get" target="_blank"><h2>Plan a trip</h2>
<label for="c-name">Your name</label><input id="c-name" autocomplete="name" required>
<label for="c-pkg">What interests you?</label><select id="c-pkg"><option>I am not sure yet</option>${packages.map((p) => `<option>${e(p.name)}</option>`).join('')}<option>Sipi Falls or Mount Elgon</option><option>Custom itinerary</option><option>Shuttle service</option><option>Hotel booking</option><option>Airport meet and greet</option></select>
<div class="pair"><div><label for="c-date">Date, if you know it</label><input id="c-date" type="date"></div><div><label for="c-n">Number of people</label><input id="c-n" type="number" min="1" max="500" inputmode="numeric"></div></div>
<label for="c-msg">Message</label><textarea id="c-msg" name="text" rows="4"></textarea>
<div class="row"><button class="btn" type="submit" value="wa">${icon('chat')}Send on WhatsApp</button><button class="btn line needs-js" type="submit" value="mail" hidden>${icon('mail')}Send by email</button></div>
<p class="fine">This opens WhatsApp or your email app with the message ready to send.</p></form></div></section>`,
});

base = '/';
page({ file: '404.html', index: false, title: 'Page not found | Atlas Uganda Explorers', desc: 'This page does not exist.',
  body: `<section class="band plum head lost"><div class="wrap"><h1>This page is not on the map</h1><p class="lead">The link may be old. All our tours are listed in one place.</p><a class="btn" href="/tours">See tours and prices</a></div></section>` });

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
