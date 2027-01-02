import {test} from 'node:test';
import assert from 'node:assert/strict';
import { observedOffers,cancellationExposure,cardComparison } from '../src/lib/research.ts';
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
 assert.equal(mayPublish('en','after-65','2026-12-25',''),true);assert.equal(mayPublish('en','new','2027-01-02',''),false);assert.equal(mayPublish('en','new','2027-01-02','2027-01-01','2027-01-02'),false);assert.equal(mayPublish('en','new','2027-01-02','2027-01-02','2027-01-02'),true);assert.equal(mayPublish('en','new','2027-01-02','2027-01-03','2027-01-02'),false);
});
test('all translated routes are distinct',()=>{const routes=Object.values(PAGE_PATHS).flatMap(p=>LOCALES.map(l=>p[l]));assert.equal(routes.length,new Set(routes).size);});
