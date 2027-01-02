import { reviewedOn } from './review.ts';
export function mayPublish(locale:string,key:string,updated:string,reviewDate=reviewedOn(locale,key),today=new Date().toISOString().slice(0,10)) {
  return !!(reviewDate && /^\d{4}-\d{2}-\d{2}$/.test(reviewDate) && reviewDate >= updated && reviewDate<=today);
}
