import { reviewedOn } from './review.ts';
export const LEGACY_GUIDES = new Set(['after-65','medical','annual','abroad','schengen','cancellation','card','ski','adventure-sports','two-policies','flights','australia','turkey']);
export function mayPublish(locale:string,key:string,updated:string,reviewDate=reviewedOn(locale,key),today=new Date().toISOString().slice(0,10)) {
  return LEGACY_GUIDES.has(key) || !!(reviewDate && /^\d{4}-\d{2}-\d{2}$/.test(reviewDate) && reviewDate >= updated && reviewDate<=today);
}
