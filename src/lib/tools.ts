/** Cost of an annual policy against single policies. Trips over the annual day limit also need their own policy. Null until there is enough to compare. */
export function annualResult(annual: number, maxDays: number, trips: { price: number; days: number }[]): { saving: number; tooLong: number } | null {
  const valid = trips.filter((t) => Number.isFinite(t.price) && t.price > 0);
  if (!Number.isFinite(annual) || !(annual > 0) || !Number.isInteger(maxDays) || maxDays < 1 || !valid.length || valid.some(t=>!Number.isInteger(t.days)||t.days<1)) return null;
  const single = valid.reduce((s, t) => s + t.price, 0);
  const long = valid.filter((t) => maxDays > 0 && t.days > maxDays);
  const withAnnual = annual + long.reduce((s, t) => s + t.price, 0);
  return { saving: Math.round((single - withAnnual) * 100) / 100, tooLong: long.length };
}

type Place = 'eu' | 'other';
/** EU261 in outline: scope, then arrival delay or late cancellation, then the cause, then the distance. */
export function flightResult(a: { from: Place; to: Place; carrier: Place; what: 'late' | 'short' | 'cancelled'; distance: '1' | '2' | '3'; cause: 'normal' | 'extraordinary' }): { applies: boolean; amount: number } {
  const applies = a.from === 'eu' || (a.to === 'eu' && a.carrier === 'eu');
  if (!applies) return { applies, amount: 0 };
  if (a.what === 'short' || a.cause === 'extraordinary') return { applies, amount: 0 };
  // Flights inside the EU never go above 400.
  const amount = a.distance === '1' ? 250 : a.distance === '2' || (a.from === 'eu' && a.to === 'eu') ? 400 : 600;
  return { applies, amount };
}
