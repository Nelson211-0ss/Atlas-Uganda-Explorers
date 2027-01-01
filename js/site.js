// Filters, booking requests and small touches. Every page also works without this file.
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const usd = (n) => 'US$' + n.toLocaleString('en-US');
  const day = (v) => (v ? new Date(v + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '');
  const now = new Date(), today = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  $$('[data-year]').forEach((n) => (n.textContent = now.getFullYear()));
  $$('.needs-js').forEach((n) => (n.hidden = false));
  $$('input[type=date]').forEach((n) => (n.min = today));

  // Trip filters on the home page and the trips page
  const filters = $('[data-filters]');
  if (filters) {
    const box = $('[data-cards]'), cards = $$('.card', box), count = $('[data-count]'), all = count.textContent, reset = $('[data-reset]'), go = $('[data-show]');
    const run = (save) => {
      const { cat, who, sort } = Object.fromEntries(new FormData(filters));
      let n = 0;
      cards.forEach((c) => {
        const show = (!cat || c.dataset.cat === cat) && (!who || c.dataset.who.split(' ').includes(who));
        c.hidden = !show;
        n += show;
      });
      const order = [...cards];
      if (sort) order.sort((a, b) => (a.dataset.price - b.dataset.price) * (sort === 'low' ? 1 : -1));
      box.append(...order);
      const trips = `${n} ${n === 1 ? 'trip' : 'trips'}`;
      count.textContent = cat || who ? `${trips} ${n === 1 ? 'fits' : 'fit'}` : all;
      reset.hidden = !(cat || who);
      $('[data-empty]').hidden = n > 0;
      if (go) go.textContent = n ? `Show ${trips}` : 'See options';
      if (save && !go) {
        const q = new URLSearchParams(Object.entries({ cat, who, sort }).filter(([, v]) => v)).toString();
        history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
      }
    };
    const q = new URLSearchParams(location.search);
    filters.hidden = false;
    for (const f of $$('select', filters)) if ([...f.options].some((o) => o.value === q.get(f.name))) f.value = q.get(f.name);
    filters.addEventListener('change', () => run(true));
    filters.addEventListener('submit', (ev) => { ev.preventDefault(); if (filters.dataset.jump) $(filters.dataset.jump).scrollIntoView(); });
    reset.addEventListener('click', () => { filters.reset(); run(true); $('select', filters).focus(); });
    run();
  }

  // River stops show one place at a time. A link such as /#busowoko-falls opens on that place.
  const stops = $$('[data-stop]');
  if (stops.length) {
    const open = (id) => {
      stops.forEach((a) => (a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      $$('.panels article').forEach((x) => x.classList.toggle('on', x.id === id));
    };
    const linked = () => stops.some((a) => a.hash === location.hash) && (open(location.hash.slice(1)), $('#river').scrollIntoView(), true);
    stops.forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); open(a.hash.slice(1)); }));
    addEventListener('hashchange', linked);
    if (!linked()) open('source-of-the-nile');
  }

  const book = $('[data-book]');
  if (book) {
    const trip = $('#b-trip'), n = $('#b-n'), date = $('#b-date');
    const read = () => {
      const d = trip ? trip.selectedOptions[0].dataset : book.dataset, people = Math.max(0, Math.floor(+n.value || 0));
      const price = +d.price, min = +d.min || 0, short = people < min, each = d.unit === 'per person';
      if (each && short && !d.bill) return { d, people, label: 'Price', cost: price, note: `per person. This trip needs at least ${min} guests.` };
      if (!each) return { d, people, label: 'Price', cost: price, note: d.unit ? 'One price for the family.' : 'We confirm the group size this price covers in your quote.' };
      return { d, people, label: 'Estimated total', sure: true, cost: price * (short ? min : people), note: short ? `This trip is priced for at least ${min} guests, so smaller groups pay for ${min}.` : `${usd(price)} for each person.` };
    };
    const show = () => {
      const r = read();
      $('[data-total-label]').textContent = r.label;
      $('[data-total]').textContent = usd(r.cost);
      $('[data-total-note]').textContent = r.note;
    };
    $$('[data-step]', book).forEach((b) => b.addEventListener('click', () => { n.value = Math.min(500, Math.max(1, (+n.value || 0) + +b.dataset.step)); show(); }));
    book.addEventListener('input', show);
    show();
    book.addEventListener('submit', () => {
      const r = read(), lines = [`Hello Atlas Uganda Explorers, I would like to book: ${r.d.name}.`];
      if (date.value) lines.push(`Date: ${day(date.value)}`);
      if (r.people) lines.push(`People: ${r.people}`);
      if (r.sure && r.people) lines.push(`Estimated total: ${usd(r.cost)}`);
      lines.push('Please confirm availability and what is included.');
      book.elements.text.value = lines.join('\n');
    });
  }

  const contact = $('[data-contact]');
  if (contact) contact.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const v = (id) => $('#' + id).value.trim();
    const text = [`Hello Atlas Uganda Explorers, my name is ${v('c-name')}.`, `Interested in: ${v('c-pkg')}`, v('c-date') && `Date: ${day(v('c-date'))}`, v('c-n') && `People: ${v('c-n')}`, v('c-msg') && `\n${v('c-msg')}`].filter(Boolean).join('\n');
    if (ev.submitter?.value === 'mail') location.href = `mailto:${contact.dataset.email}?subject=${encodeURIComponent('Trip enquiry: ' + v('c-pkg'))}&body=${encodeURIComponent(text)}`;
    else open(`https://wa.me/${contact.dataset.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  // The header is see-through at the top of the page and solid once you scroll or open the menu
  const menu = $('[data-menu]'), top = $('[data-top]'), nav = $('#menu');
  const solid = () => top.classList.toggle('solid', scrollY > 24 || (nav.classList.contains('open') && menu.offsetParent !== null));
  menu.addEventListener('click', () => { menu.setAttribute('aria-expanded', nav.classList.toggle('open')); solid(); });
  addEventListener('scroll', solid, { passive: true });
  addEventListener('resize', solid);
  solid();
})();
