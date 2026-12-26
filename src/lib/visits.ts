// Cookie-free page counter for the Ownizo back office (admin.adlerrochefort.com, Site visits).
// Sends the page, the source and the time on page; the server adds country and device type.
// No session id, no trip details, and nothing is written on the device.
// To leave out your own visits, open voyavist.com/?no-count=1 once on each device (?no-count=0 undoes it).
const ENDPOINT = 'https://admin.adlerrochefort.com/api/site-track';
const HOST = 'voyavist.com';
const CAMPAIGN = ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'gbraid', 'wbraid'];

/** Page address with campaign parameters only: ages, dates and destinations in a link are never sent. */
export function cleanUrl(href: string): string {
  const u = new URL(href);
  const keep = new URLSearchParams();
  for (const k of CAMPAIGN) if (u.searchParams.has(k)) keep.set(k, u.searchParams.get(k)!);
  return `${u.origin}${u.pathname}${keep.size ? `?${keep}` : ''}`;
}

function optedOut(): boolean {
  try {
    const flag = new URLSearchParams(location.search).get('no-count');
    if (flag === '1') localStorage.setItem('vv-no-count', '1');
    if (flag === '0') localStorage.removeItem('vv-no-count');
    return localStorage.getItem('vv-no-count') === '1';
  } catch {
    return false;
  }
}

export function countVisit() {
  if (location.hostname.replace(/^www\./, '') !== HOST || optedOut() || navigator.webdriver) return;
  const visitId = crypto.randomUUID();
  const started = Date.now();
  const url = cleanUrl(location.href);
  const send = (data: Record<string, unknown>, beacon = false) => {
    const body = JSON.stringify({ visitId, url, path: location.pathname, sessionId: null, ...data });
    try {
      if (beacon && navigator.sendBeacon) navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain' }));
      else fetch(ENDPOINT, { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
    } catch {}
  };
  send({ action: 'visit-start', referrer: document.referrer ? cleanUrl(document.referrer) : '' });

  let ended = false;
  const end = () => {
    if (ended) return;
    ended = true;
    send({ action: 'visit-end', durationSeconds: (Date.now() - started) / 1000 }, true);
  };
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && end());
  window.addEventListener('pagehide', end);

  // Comparison form: offers shown and offer chosen (dispatched by quote-form.ts)
  window.addEventListener('vv:quote', (e) => {
    const { event, tripType, data } = (e as CustomEvent).detail;
    send({ action: 'widget-event', event, tripType, data });
  });
  // HelloSafe checkout window: sale confirmed
  window.addEventListener('message', (e) => {
    if (e.origin !== 'https://hellosafe.com' || e.data?.type !== 'hellosafe:embed:event' || e.data.name !== 'sale_confirmed') return;
    send({ action: 'widget-event', event: 'sale_confirmed', data: e.data.data ?? {} }, true);
  });
}
