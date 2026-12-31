// Filters, booking requests and small touches. Every page also works without this file.
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const usd = (n) => 'US$' + n.toLocaleString('en-US');
  const day = (v) => (v ? new Date(v + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '');
  const now = new Date(), today = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  $$('[data-year]').forEach((n) => (n.textContent = now.getFullYear()));
  $$('.needs-js').forEach((n) => (n.hidden = false));
  $$('input[type=date]').forEach((n) => (n.min = today));

  const filters = $('[data-filters]');
  if (filters) {
    const box = $('[data-cards]'), cards = $$('.card', box), empty = $('[data-empty]');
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
      $('[data-count]').textContent = `${n} ${n === 1 ? 'package' : 'packages'}`;
      empty.hidden = n > 0;
      if (save) {
        const q = new URLSearchParams(Object.entries({ cat, who, sort }).filter(([, v]) => v)).toString();
        history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
      }
    };
    const q = new URLSearchParams(location.search);
    filters.hidden = false;
    for (const k of ['who', 'sort']) if ([...filters[k].options].some((o) => o.value === q.get(k))) filters[k].value = q.get(k);
    const radio = $$('[name=cat]', filters).find((r) => r.value === q.get('cat'));
    if (radio) radio.checked = true;
    filters.addEventListener('change', () => run(true));
    filters.addEventListener('submit', (ev) => ev.preventDefault());
    $('[data-reset]').addEventListener('click', () => { filters.reset(); run(true); });
    run();
  }

  const book = $('[data-book]');
  if (book) {
    const { name, unit } = book.dataset, price = +book.dataset.price, min = +book.dataset.min || 0, bill = !!book.dataset.bill;
    const n = $('#b-n'), date = $('#b-date'), out = $('[data-total]');
    const people = () => Math.max(0, Math.floor(+n.value || 0));
    const cost = () => (unit === 'per person' ? price * (bill ? Math.max(people(), min) : people()) : price);
    const short = () => min && people() < min;
    const show = () => {
      if (!people()) return (out.textContent = '');
      if (short() && !bill) return (out.textContent = `This tour needs at least ${min} guests. Ask us about joining another group.`);
      if (!unit) return (out.textContent = `Listed price ${usd(price)}. We confirm it for ${people()} people.`);
      out.textContent = `Estimated total ${usd(cost())}` + (short() ? `, the price of ${min} guests` : '');
    };
    n.addEventListener('input', show);
    show();
    book.addEventListener('submit', () => {
      const lines = [`Hello Atlas Uganda Explorers, I would like to book: ${name}.`];
      if (date.value) lines.push(`Date: ${day(date.value)}`);
      if (people()) lines.push(`People: ${people()}`);
      if (people() && unit && !(short() && !bill)) lines.push(`Estimated total: ${usd(cost())}`);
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

  // The phone menu is a popover. Close it when the window grows to the desktop layout.
  matchMedia('(min-width:961px)').addEventListener('change', (m) => m.matches && $('#menu:popover-open')?.hidePopover());
})();
