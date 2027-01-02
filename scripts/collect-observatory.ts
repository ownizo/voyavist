/** Synthetic scenarios only. No purchase/checkout, customer details, premiums, offer IDs or names in snapshots. */
import { writeFileSync, readdirSync } from 'node:fs';
import { atlasPost } from '../src/lib/atlas.ts';
import { buildTrip } from '../src/lib/quotes.ts';
import { env } from '../src/lib/env.ts';

if (process.env.OBSERVATORY_COLLECTION_AUTHORIZED !== 'yes') throw new Error('Collection and republication permission required. See docs/OBSERVATORY.md.');
const day = new Date();
const collected = day.toISOString().slice(0,10);
const start = new Date(day.getTime()+90*86400000).toISOString().slice(0,10);
const end = new Date(day.getTime()+103*86400000).toISOString().slice(0,10);
const output = `public/data/observatory-${collected}.json`;
if(readdirSync('public/data').some(name=>name.startsWith(`observatory-${collected.slice(0,7)}-`)&&name.endsWith('.json'))) {
  console.log('Monthly snapshot already exists; no requests made.');
  process.exit(0);
}
const direct = !!((env('ATLAS_KEY_ID') ?? env('ATLAS_API_KEY')) && env('ATLAS_SIGNING_SECRET'));
const rows:{residence:string;age:number;destination:string;days:number;start:string;end:string;cancellation:boolean;offers:number;medicalLimitsEUR:number[]}[]=[];
for (const residence of ['FR','GB']) for (const age of [40,66,76,86]) {
  const input={residence,destinations:['US'],start,end,ages:[age],type:'holiday',lang:residence==='FR'?'fr':'en'};
  let data:any;
  if (direct) {
    const trip=buildTrip(input);
    data=await atlasPost('/api/v1/travel/quotes',{trip,language:input.lang});
  } else {
    // Reuse Voyavist's own production quote integration and credentials; no checkout endpoint is called.
    const response=await fetch('https://voyavist.com/api/quote',{
      method:'POST',headers:{'content-type':'application/json','origin':'https://voyavist.com','accept':'application/json'},
      body:JSON.stringify(input),signal:AbortSignal.timeout(35_000)
    });
    if(!response.ok) throw new Error(`Quote request failed: HTTP ${response.status}; no snapshot published.`);
    data=await response.json();
  }
  if (!Array.isArray(data.offers)) throw new Error('Invalid response; no snapshot published.');
  const offers=data.offers.filter((o:any)=>typeof o?.price?.amount==='number' && Number.isFinite(o.price.amount));
  if (offers.length!==data.offers.length) throw new Error('Incomplete or unexpected offer response; no snapshot published.');
  const medicalLimitsEUR=offers.flatMap((o:any)=>{
    const g=direct?o.guarantees?.hospitalFeesAbroad:o.cover?.hospitalFeesAbroad;
    const currency=direct?o.guaranteeCurrency:o.coverCurrency;
    return currency==='EUR' && g?.state && g.state!=='not_available' && typeof g.value==='number' && Number.isFinite(g.value) && g.value>=0?[g.value]:[];
  });
  rows.push({residence,age,destination:'US',days:14,start,end,cancellation:false,offers:offers.length,medicalLimitsEUR});
  console.log(`${residence}/${age}: ${offers.length} offers`);
  await new Promise(r=>setTimeout(r,1500));
}
writeFileSync(output,JSON.stringify({collected_on:collected,method:'One synthetic HelloSafe quote for each scenario; trips start 90 days after collection; offer count with price present; EUR medical limits only where explicitly returned; no premiums or personal data in this dataset.',rows},null,2)+'\n',{flag:'wx'});
console.log('Snapshot created:',output);
