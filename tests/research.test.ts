import { readdirSync, readFileSync } from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import { observedOffers,cancellationExposure,cardComparison } from '../src/lib/research.ts';
import { reviewedOn } from '../src/data/review.ts';
import { mayPublish } from '../src/data/editorial-gate.ts';
import {PAGE_PATHS, LOCALES} from '../src/routes.ts';
test('observed counts never interpolate and preserve zero',()=>{
 const rows=[{age:'86',fr:2,gb:0}];assert.equal(observedOffers(rows,'GB',86),0);assert.equal(observedOffers(rows,'FR',86),2);assert.equal(observedOffers(rows,'FR',85),null);assert.equal(observedOffers(rows,'DE',86),null);
});
test('cancellation exposure is arithmetic only and rejects impossible refund',()=>{
 assert.deepEqual(cancellationExposure(3400,900,2000),{nonRefundable:2500,aboveLimit:500});assert.equal(cancellationExposure(10,11,0),null);assert.equal(cancellationExposure(NaN,0,0),null);
});
test('card comparison reports duration gaps and rejects blanks',()=>{
 const a={medical:155000,max:90,cancel:5000,excess:50},b={medical:300000,max:30,cancel:4000,excess:0};assert.deepEqual(cardComparison(60,[a,b]),{medicalDifference:-145000,cancellationDifference:1000,excessDifference:50,exceedsDuration:[false,true]});assert.equal(cardComparison(60,[a,{...b,max:NaN}]),null);
});
test('new guides require explicit current approval',()=>{
 assert.equal(mayPublish('en','after-65','2026-12-25',''),false);assert.equal(mayPublish('en','new','2027-01-02',''),false);assert.equal(mayPublish('en','new','2027-01-02','2027-01-01','2027-01-02'),false);assert.equal(mayPublish('en','new','2027-01-02','2027-01-02','2027-01-02'),true);assert.equal(mayPublish('en','new','2027-01-02','2027-01-03','2027-01-02'),false);
});
test('all translated routes are distinct',()=>{const routes=Object.values(PAGE_PATHS).flatMap(p=>LOCALES.map(l=>p[l]));assert.equal(routes.length,new Set(routes).size);});

test('approval is limited to the 26 guide versions explicitly approved',()=>{
 for(const locale of ['en','fr']) for(const key of ['after-65','medical','annual','abroad','schengen','cancellation','card','ski','adventure-sports','two-policies','flights','australia','turkey']) {assert.equal(reviewedOn(locale,key),'2027-01-02');assert.equal(mayPublish(locale,key,'2027-01-03',undefined,'2027-01-03'),false);}
 assert.equal(reviewedOn('en','new'),undefined);
});
test('monthly snapshots contain eight complete aggregate scenarios without raw quotes',()=>{
 for(const file of readdirSync('public/data').filter(f=>/^observatory-\d{4}-\d{2}-\d{2}\.json$/.test(f))){
  const s=JSON.parse(readFileSync('public/data/'+file,'utf8'));
  assert.equal(file,`observatory-${s.collected_on}.json`);
  assert.equal(s.rows.length,8);
  assert.deepEqual(new Set(s.rows.map((r:any)=>r.residence+'/'+r.age)),new Set(['FR','GB'].flatMap(res=>[40,66,76,86].map(age=>res+'/'+age))));
  for(const r of s.rows){
   assert.deepEqual(Object.keys(r).sort(),['age','cancellation','days','destination','end','medicalLimitsEUR','offers','residence','start']);
   assert.equal(r.destination,'US');assert.equal(r.days,14);assert.equal(r.cancellation,false);
   assert.equal((Date.parse(r.start)-Date.parse(s.collected_on))/86400000,90);
   assert.equal((Date.parse(r.end)-Date.parse(r.start))/86400000,13);
   assert.ok(Number.isInteger(r.offers)&&r.offers>=0);
   assert.ok(Array.isArray(r.medicalLimitsEUR)&&r.medicalLimitsEUR.length<=r.offers&&r.medicalLimitsEUR.every((n:number)=>Number.isFinite(n)&&n>=0));
  }
 }
});
