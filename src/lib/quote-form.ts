// Browser code of the comparison form.
type Cover = { state: string; value?: number | string; excess?: number | string };
type Offer = { id: number; name: string; insurer: string; price: { amount: number; currency: string; from: boolean }; coverCurrency?: string; cover: Record<string, Cover>; documents: { ipid?: string; terms?: string }; position?: number };

const LINES = ['hospitalFeesAbroad', 'rapatriationAssistance', 'cancelTrip', 'suitcaseInsurance', 'privateRc'];
const CURRENCY: Record<string, string> = { GB: 'GBP', US: 'USD', CA: 'CAD', AU: 'AUD', NZ: 'NZD', CH: 'CHF', LI: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', CZ: 'CZK', HU: 'HUF', RO: 'RON', SG: 'SGD', HK: 'HKD', JP: 'JPY', IN: 'INR', BR: 'BRL', MX: 'MXN', ZA: 'ZAR', AE: 'AED', IL: 'ILS', TR: 'TRY' };

export function initQuote(root: HTMLElement) {
  const { lang, intl, f } = JSON.parse(root.dataset.config!);
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const form = $<HTMLFormElement>('form');
  const res = $<HTMLSelectElement>('#q-res');
  const dest = $<HTMLSelectElement>('#q-dest');
  const start = $<HTMLInputElement>('#q-start');
  const end = $<HTMLInputElement>('#q-end');
  const ages = $('.ages');
  const types = $('.types');
  const type = form.elements.namedItem('type') as RadioNodeList;
  const details = $<HTMLDetailsElement>('details');
  const cancel = $<HTMLInputElement>('#q-cancel');
  const cost = $<HTMLInputElement>('#q-cost');
  const sports = $<HTMLInputElement>('#q-sports');
  const error = $('form .error');
  const payError = $('[data-pay-error]');
  const loading = $('.loading');
  const results = $('[data-results]');
  const sort = $<HTMLSelectElement>('#q-sort');
  const more = $('[data-more]');
  const dialog = $<HTMLDialogElement>('dialog');
  const frame = $<HTMLIFrameElement>('iframe');
  const names = new Map([...res.options].map((o) => [o.value, o.text]));
  const q = new URLSearchParams(location.search);
  const el = (tag: string, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });

  // Destinations
  const chosen: string[] = [];
  const drawChips = () =>
    $('.chips').replaceChildren(
      ...chosen.map((c) => {
        const li = el('li', names.get(c));
        const x = el('button', '×') as HTMLButtonElement;
        x.type = 'button';
        x.setAttribute('aria-label', `${f.remove} ${names.get(c)}`);
        x.onclick = () => { chosen.splice(chosen.indexOf(c), 1); drawChips(); dest.focus(); };
        li.append(x);
        return li;
      })
    );
  const addDest = (c: string) => { if (names.has(c) && !chosen.includes(c) && chosen.length < 20) { chosen.push(c); drawChips(); } };
  dest.onchange = () => { addDest(dest.value); dest.value = ''; };
  (q.get('destinations') ?? '').toUpperCase().split(',').forEach(addDest);

  // Travellers
  const addAge = (value = '') => {
    if (ages.children.length >= 10) return;
    const box = el('span');
    const input = el('input') as HTMLInputElement;
    Object.assign(input, { type: 'number', min: '0', max: '120', inputMode: 'numeric', placeholder: f.age, value });
    input.setAttribute('aria-label', f.age);
    box.append(input);
    if (ages.children.length) {
      const x = el('button', '×') as HTMLButtonElement;
      x.type = 'button';
      x.setAttribute('aria-label', f.remove);
      x.onclick = () => box.remove();
      box.append(x);
    }
    ages.append(box);
    return input;
  };
  const given = (q.get('ages') ?? '').split(',').filter((a) => /^\d{1,3}$/.test(a) && Number(a) <= 120);
  (given.length ? given : ['']).slice(0, 10).forEach((a) => addAge(a));
  $('[data-add]').onclick = () => addAge()?.focus();

  // Dates, options
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  start.min = end.min = today;
  const yearFrom = (iso: string) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() + 1); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };
  // What the type of insurance filled in by itself is undone when the visitor picks another type.
  let autoEnd = '';
  let autoCancel = false;
  const sync = () => {
    end.min = start.value || today;
    if (autoEnd && end.value === autoEnd) end.value = '';
    autoEnd = '';
    if (type.value === 'annual' && start.value && !end.value) end.value = autoEnd = yearFrom(start.value);
    if (type.value === 'cancellation') {
      if (!cancel.checked) cancel.checked = autoCancel = true;
      details.open = true; // the trip cost is required
    } else if (autoCancel) cancel.checked = autoCancel = false;
    $('[data-cost]').hidden = !cancel.checked;
    $('[data-currency]').textContent = CURRENCY[res.value] ?? 'EUR';
  };
  const wanted = q.get('type');
  if (wanted && Object.hasOwn(f.types, wanted)) type.value = wanted;
  cancel.checked = q.get('cancellation') === '1';
  sports.checked = q.get('sports') === '1';
  if (cancel.checked || sports.checked) details.open = true;
  [start, types, cancel, res].forEach((i) => i.addEventListener('change', sync));

  // Country of residence: ?residence=, else the visitor's country, else the site language
  let touched = false;
  res.addEventListener('change', () => (touched = true));
  res.value = root.dataset.home!;
  const asked = (q.get('residence') ?? '').toUpperCase();
  if (names.has(asked)) res.value = asked;
  else
    fetch('/api/geo', { signal: AbortSignal.timeout(2000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!touched && names.has(d?.country)) { res.value = d.country; sync(); } })
      .catch(() => {});
  sync();

  const show = (view: 'form' | 'loading' | 'results') => { form.hidden = view !== 'form'; loading.hidden = view !== 'loading'; results.hidden = view !== 'results'; };
  const fail = (text: string, at?: HTMLElement | null) => {
    show('form');
    error.textContent = text;
    error.hidden = false;
    at?.focus();
  };
  const money = (n: number, currency: string, digits = 2) => {
    try { return new Intl.NumberFormat(intl, { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n); } catch { return `${n} ${currency}`; }
  };
  const amount = (v: number | string, currency?: string) => (typeof v === 'number' && currency ? money(v, currency, 0) : String(v));
  const coverText = (g: Cover | undefined, currency?: string) => {
    if (!g) return f.yours;
    const main = g.state === 'value' && g.value != null ? amount(g.value, currency) : g.state === 'actual_costs' ? f.actual : g.state === 'unlimited' ? f.unlimited : g.state === 'included' ? f.included : f.see;
    return g.excess ? `${main} (${f.excess} ${amount(g.excess, currency)})` : main;
  };
  const medical = (o: Offer) => { const g = o.cover.hospitalFeesAbroad; return g?.state === 'actual_costs' || g?.state === 'unlimited' ? Infinity : typeof g?.value === 'number' ? g.value : 0; };

  /** Anonymous counts for the visit counter (visits.ts): never ages, dates or countries. */
  const report = (event: string, data: Record<string, unknown>) => window.dispatchEvent(new CustomEvent('vv:quote', { detail: { event, tripType: type.value, data } }));

  let current: { key: string; offers: Offer[]; all: boolean; cancellation: boolean } | null = null;
  const safe = (u?: string) => (u && u.startsWith('https://') ? u : undefined);
  const draw = () => {
    if (!current) return;
    const by: Record<string, (a: Offer, b: Offer) => number> = {
      position: (a, b) => (a.position ?? 999) - (b.position ?? 999),
      price: (a, b) => a.price.amount - b.price.amount,
      medical: (a, b) => (medical(a) === medical(b) ? a.price.amount - b.price.amount : medical(b) > medical(a) ? 1 : -1)
    };
    const list = [...current.offers].sort(by[sort.value]);
    const lines = LINES.filter((l) => l !== 'cancelTrip' || current!.cancellation);
    $('.offers').replaceChildren(
      ...(current.all ? list : list.slice(0, 5)).map((o) => {
        const li = el('li');
        const top = el('div', '', 'offer-top');
        const who = el('div');
        who.append(el('span', o.insurer), el('strong', o.name));
        const price = el('div', (o.price.from ? f.from + ' ' : '') + money(o.price.amount, o.price.currency), 'price');
        price.append(el('small', f.total));
        top.append(who, price);
        const dl = el('dl', '', 'cover');
        for (const l of lines) { const d = el('div'); d.append(el('dt', f.cover[l]), el('dd', coverText(o.cover[l], o.coverCurrency))); dl.append(d); }
        const bottom = el('div', '', 'offer-end');
        const docs = el('p');
        for (const [u, label] of [[safe(o.documents.ipid), f.ipid], [safe(o.documents.terms), f.terms]] as const) if (u) docs.append(Object.assign(el('a', label) as HTMLAnchorElement, { href: u, target: '_blank', rel: 'noopener nofollow' }));
        const b = el('button', f.choose, 'btn') as HTMLButtonElement;
        b.type = 'button';
        b.setAttribute('aria-label', `${f.choose}: ${o.insurer} ${o.name}`);
        b.onclick = () => pay(o.id, b);
        bottom.append(docs, b);
        li.append(top, dl, bottom);
        return li;
      })
    );
    more.hidden = current.all || list.length <= 5;
  };
  sort.onchange = draw;
  more.onclick = () => { if (current) current.all = true; draw(); };
  $('[data-edit]').onclick = () => { show('form'); res.focus(); };

  form.onsubmit = async (e) => {
    e.preventDefault();
    error.hidden = true;
    const inputs = [...ages.querySelectorAll('input')];
    const bad = inputs.find((i) => !/^\d{1,3}$/.test(i.value.trim()) || Number(i.value) > 120);
    if (!chosen.length) return fail(f.errors.destinations, dest);
    if (!start.value || start.value < today) return fail(f.errors.start, start);
    if (!end.value || end.value < start.value) return fail(f.errors.end, end);
    if (bad) return fail(f.errors.ages, bad);
    if (cancel.checked && !(Number(cost.value) > 0)) { details.open = true; return fail(f.errors.tripCost, cost); }
    const trip = { residence: res.value, destinations: [...chosen], start: start.value, end: end.value, ages: inputs.map((i) => Number(i.value)), type: type.value, cancellation: cancel.checked, tripCost: cancel.checked ? Number(cost.value) : undefined, sports: sports.checked, lang };
    show('loading');
    try {
      const r = await fetch('/api/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(trip) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 400) return fail(f.errors[d.field] ?? f.errors.trip);
      if (!r.ok) return fail(f.errors.unavailable);
      current = { key: d.key, offers: d.offers, all: false, cancellation: trip.cancellation };
      const n = current.offers.length;
      $('[data-count]').textContent = n === 0 ? f.none : n === 1 ? f.foundOne : f.found.replace('{n}', String(n));
      const day = new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
      $('[data-summary]').textContent = `${names.get(trip.residence)} – ${trip.destinations.map((c) => names.get(c)).join(', ')}, ${day.format(new Date(trip.start))} – ${day.format(new Date(trip.end))}. ${f.age}: ${trip.ages.join(', ')}`;
      $('[data-none]').hidden = n > 0;
      $('[data-sortbox]').hidden = n < 2;
      payError.hidden = true;
      sort.value = 'position';
      draw();
      show('results');
      results.focus();
      report('quote_viewed', { offers: n });
    } catch {
      fail(f.errors.unavailable);
    }
  };

  let depth = 0;
  // replace(): opening the checkout must not add a browser history entry of its own
  const load = (url: string) => { try { frame.contentWindow!.location.replace(url); } catch { frame.src = url; } };
  async function pay(offerId: number, button: HTMLButtonElement) {
    if (!current) return;
    payError.hidden = true;
    const o = current.offers.find((x) => x.id === offerId);
    report('offer_clicked', { insurer: o?.insurer, price: o?.price.amount, currency: o?.price.currency, position: o?.position });
    button.disabled = true;
    button.textContent = f.opening;
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: current.key, offerId }) });
      if (r.status === 410) return fail(f.errors.expired);
      const d = await r.json();
      if (!r.ok || !d.embedUrl) throw new Error();
      load(d.embedUrl);
      dialog.querySelector('a')!.href = d.url;
      dialog.showModal();
      history.pushState({ checkout: true }, '');
      depth = history.length;
      document.documentElement.style.overflow = 'hidden';
    } catch {
      payError.textContent = f.errors.unavailable;
      payError.hidden = false;
      payError.scrollIntoView({ block: 'center' });
    } finally {
      button.disabled = false;
      button.textContent = f.choose;
    }
  }
  $('[data-close]').onclick = () => dialog.close();
  dialog.onclose = () => {
    load('about:blank');
    document.documentElement.style.overflow = '';
    // Drop our own history entry, unless the checkout added pages after it.
    if (history.state?.checkout && history.length === depth) history.back();
  };
  // The phone's back button closes the window and leaves the offers on screen.
  window.addEventListener('popstate', () => { if (dialog.open) dialog.close(); });
}
