/** Synthetic scenarios only; no customer details, premiums, offer IDs or names are retained. */
import { writeFileSync, existsSync } from 'node:fs';
import { atlasPost } from '../src/lib/atlas.ts';
import { buildTrip } from '../src/lib/quotes.ts';
if (process.env.OBSERVATORY_COLLECTION_AUTHORIZED !== 'yes') throw new Error('Collection and republication permission required. See docs/OBSERVATORY.md.');
const day = new Date();
const collected = day.toISOString().slice(0,10);
const start = new Date(day.getTime()+90*86400000).toISOString().slice(0,10);
const end = new Date(day.getTime()+103*86400000).toISOString().slice(0,10);
const output = `public/data/observatory-${collected}.json`;
if (existsSync(output)) throw new Error('A snapshot already exists for today; no duplicate requests.');
const rows:{residence:string;age:number;destination:string;days:number;start:string;end:string;cancellation:boolean;offers:number;medicalLimitsEUR:number[]}[]=[];
for (const residence of ['FR','GB']) for (const age of [40,66,76,86]) {
  const trip=buildTrip({residence,destinations:['US'],start,end,ages:[age],type:'holiday'});
  const data=await atlasPost('/api/v1/travel/quotes',{trip,language:residence==='FR'?'fr':'en'});
  if (!Array.isArray(data.offers)) throw new Error('Invalid response; no snapshot published.');
  const offers=data.offers.filter((o:any)=>o?.price?.amount!=null);
  const medicalLimitsEUR=offers.flatMap((o:any)=>{
    const g=o.guarantees?.hospitalFeesAbroad;
    return o.guaranteeCurrency==='EUR' && g?.state && g.state!=='not_available' && typeof g.value==='number' && Number.isFinite(g.value) && g.value>=0?[g.value]:[];
  });
  rows.push({residence,age,destination:'US',days:14,start,end,cancellation:false,offers:offers.length,medicalLimitsEUR});
  await new Promise(r=>setTimeout(r,1100));
}
writeFileSync(output,JSON.stringify({collected_on:collected,method:'One synthetic HelloSafe quote for each scenario; trips start 90 days after collection; offer count with price present; EUR medical limits only where explicitly returned; no premiums or personal data.',rows},null,2)+'\n',{flag:'wx'});
console.log('Snapshot created:',output);
