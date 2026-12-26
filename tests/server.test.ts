import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { signRequest, verifyWebhook } from '../src/lib/atlas.ts';
import { InputError, buildTrip, isHelloSafe, shapeOffer } from '../src/lib/quotes.ts';
import { annualResult, flightResult } from '../src/lib/tools.ts';

const secret = 'whsec_test';
const now = 1_800_000_000_000;
const ts = String(now / 1000);
const sig = (body: string, s = secret, t = ts) => 'v1=' + createHmac('sha256', s).update(`${t}.${body}`).digest('hex');

test('webhook: accepts a valid signature, also during a secret rotation', () => {
  assert.ok(verifyWebhook('{"a":1}', ts, sig('{"a":1}'), secret, now));
  assert.ok(verifyWebhook('{"a":1}', ts, `${sig('{"a":1}', 'old')},${sig('{"a":1}')}`, secret, now));
});
test('webhook: refuses a changed body, wrong secret, old or missing timestamp, malformed header', () => {
  assert.ok(!verifyWebhook('{"a":2}', ts, sig('{"a":1}'), secret, now));
  assert.ok(!verifyWebhook('{"a":1}', ts, sig('{"a":1}', 'x'), secret, now));
  assert.ok(!verifyWebhook('{"a":1}', ts, sig('{"a":1}'), secret, now + 301_000));
  assert.ok(!verifyWebhook('{"a":1}', null, sig('{"a":1}'), secret, now));
  assert.ok(!verifyWebhook('{"a":1}', ts, 'v1=zz', secret, now));
});
test('Atlas request signature binds timestamp, method, path and body', () => {
  const expected = 'v2=' + createHmac('sha256', 's').update('1.POST./api/v1/travel/quotes.{}').digest('hex');
  assert.equal(signRequest('s', '1', 'POST', '/api/v1/travel/quotes', '{}'), expected);
});

const base = { residence: 'fr', destinations: ['US', 'us'], start: '2027-04-05', end: '2027-04-18', ages: [40] };
const clock = Date.parse('2026-12-25T12:00:00Z');
test('trip: valid input becomes an Atlas trip', () => {
  const t = buildTrip(base, clock);
  assert.deepEqual([t.countryResidence, t.arrivalCountries, t.travellers, t.currency, t.intent, 'tripPrice' in t], ['FR', ['US'], [{ age: 40 }], 'EUR', 'forTourism', false]);
  assert.equal(buildTrip({ ...base, type: 'annual' }, clock).isAnnual, true);
  assert.equal(buildTrip({ ...base, cancellation: true, tripCost: 3000.4 }, clock).tripPrice, 3000);
});
test('trip: each invalid field is named', () => {
  const cases: [object, string][] = [[{ residence: 'XX' }, 'residence'], [{ destinations: [] }, 'destinations'], [{ start: '2026-12-01' }, 'start'], [{ start: '2027-02-30' }, 'start'], [{ end: '2027-04-01' }, 'end'], [{ ages: [130] }, 'ages'], [{ ages: ['40'] }, 'ages'], [{ cancellation: true }, 'tripCost'], [{ type: 'cancellation' }, 'tripCost']];
  for (const [change, field] of cases) assert.throws(() => buildTrip({ ...base, ...change }, clock), (e) => e instanceof InputError && e.field === field, field);
  assert.equal(buildTrip({ ...base, type: 'constructor' }, clock).intent, 'forTourism');
});
test('offers keep insurer and documents, and drop guarantees that are not available', () => {
  const o = shapeOffer({ id: 1, name: 'P', insurer: { name: 'I' }, price: { amount: 10, currency: 'EUR' }, guaranteeCurrency: 'EUR', guarantees: { a: { state: 'not_available' }, b: { state: 'value', value: 5, franchise: 30 } }, documents: { ipidUrl: 'i', cgvUrl: 'c' } });
  assert.deepEqual(o.cover, { b: { state: 'value', value: 5, excess: 30 } });
  assert.deepEqual([o.insurer, o.documents], ['I', { ipid: 'i', terms: 'c' }]);
});
test('only HelloSafe addresses can open as checkout', () => {
  assert.ok(isHelloSafe('https://atlas.hellosafe.com/r/x'));
  for (const u of ['http://hellosafe.com', 'https://hellosafe.com.evil.io', 'https://evilhellosafe.com', 'javascript:alert(1)']) assert.ok(!isHelloSafe(u), u);
});
test('annual calculator adds a separate policy for trips over the limit', () => {
  assert.deepEqual(annualResult(96, 31, [{ price: 28, days: 5 }, { price: 34, days: 7 }, { price: 52, days: 25 }]), { saving: 18, tooLong: 0 });
  assert.deepEqual(annualResult(96, 31, [{ price: 28, days: 5 }, { price: 34, days: 7 }, { price: 52, days: 40 }]), { saving: -34, tooLong: 1 });
  assert.equal(annualResult(NaN, 31, [{ price: 1, days: 1 }]), null);
});
test('flight checker: scope, cause and amounts', () => {
  const f = { from: 'eu', to: 'other', carrier: 'other', what: 'late', distance: '3', cause: 'normal' } as const;
  assert.deepEqual(flightResult(f), { applies: true, amount: 600 });
  assert.deepEqual(flightResult({ ...f, from: 'other', to: 'eu' }), { applies: false, amount: 0 });
  assert.deepEqual(flightResult({ ...f, from: 'other', to: 'eu', carrier: 'eu' }), { applies: true, amount: 600 });
  assert.deepEqual(flightResult({ ...f, to: 'eu' }), { applies: true, amount: 400 });
  assert.deepEqual(flightResult({ ...f, cause: 'extraordinary' }), { applies: true, amount: 0 });
});

test('the visit counter keeps campaign parameters and drops trip details', async () => {
  const { cleanUrl } = await import('../src/lib/visits.ts');
  assert.equal(cleanUrl('https://voyavist.com/compare?destinations=TR&ages=72&utm_source=chatgpt.com#x'), 'https://voyavist.com/compare?utm_source=chatgpt.com');
  assert.equal(cleanUrl('https://voyavist.com/fr/comparer?residence=FR'), 'https://voyavist.com/fr/comparer');
});
