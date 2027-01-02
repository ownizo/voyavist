export type AgeRow = {age:string;fr:number;gb:number};
export function observedOffers(rows: AgeRow[], residence: string, age: number): number | null {
  if (!Number.isInteger(age) || age < 0 || age > 120 || !['FR','GB'].includes(residence)) return null;
  const row = rows.find(r => Number(r.age) === age);
  return row ? (residence === 'FR' ? row.fr : row.gb) : null;
}
export function cancellationExposure(total:number, refund:number, limit:number) {
  if (![total,refund,limit].every(v => Number.isFinite(v) && v >= 0) || refund > total) return null;
  const round = (n:number) => Math.round(n*100)/100;
  const nonRefundable = round(total-refund);
  return {nonRefundable, aboveLimit:round(Math.max(0,nonRefundable-limit))};
}
export function cardComparison(days:number, policies:{medical:number;max:number;cancel:number;excess:number}[]) {
  if (!Number.isInteger(days) || days < 1 || policies.length !== 2 || !policies.every(p => [p.medical,p.max,p.cancel,p.excess].every(v => Number.isFinite(v) && v>=0) && Number.isInteger(p.max) && p.max>0)) return null;
  return {medicalDifference:policies[0].medical-policies[1].medical, cancellationDifference:policies[0].cancel-policies[1].cancel, excessDifference:policies[0].excess-policies[1].excess, exceedsDuration:policies.map(p=>days>p.max)};
}
