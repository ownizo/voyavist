import { observedOffers, cancellationExposure, cardComparison } from './research';
const fr = document.documentElement.lang === 'fr';
const l = (en:string, french:string) => fr ? french : en;
const format = (n:number) => new Intl.NumberFormat(fr?'fr-FR':'en-GB',{maximumFractionDigits:2}).format(n);
function bind(id:string, handler:(root:HTMLElement, fields:FormData)=>string) {
  const root=document.getElementById(id);
  const form=root?.querySelector('form');
  if (!root || !form) return;
  form.addEventListener('submit',e=>{ e.preventDefault(); if (form.reportValidity()) root.querySelector('.out')!.textContent=handler(root,new FormData(form)); });
}
const num = (fields:FormData,k:string) => {const v=fields.get(k);return typeof v==='string' && v.trim()!=='' ? Number(v):NaN;};
export function initResearch() {
  bind('elig',(root,fields)=>{
    const age=num(fields,'age'), res=String(fields.get('res'));
    const count=observedOffers(JSON.parse(root.dataset.rows!),res,age);
    const q=new URLSearchParams({ages:String(age)});
    if (res==='FR'||res==='GB') q.set('residence',res);
    root.querySelector<HTMLAnchorElement>('[data-live]')!.href=root.dataset.compare+'?'+q;
    return count===null?l('This age and residence were not tested. Check live offers.','Cet âge et cette résidence n’ont pas été testés. Consultez les offres en direct.'):l(`${count} offers in the historical US scenario. This is not a present eligibility decision.`,`${count} offres dans le scénario américain historique. Ce n’est pas une décision d’éligibilité actuelle.`);
  });
  bind('cancel-tool',(_,fields)=>{
    const r=cancellationExposure(num(fields,'total'),num(fields,'refund'),num(fields,'limit'));
    return r?l(`Non-refundable exposure: ${format(r.nonRefundable)}. Above the entered limit: ${format(r.aboveLimit)} (same currency).`,`Frais non remboursables : ${format(r.nonRefundable)}. Au-delà du plafond saisi : ${format(r.aboveLimit)} (même devise).`):l('Enter valid amounts; refunds cannot exceed total cost.','Saisissez des montants valides ; le remboursement ne peut dépasser le total.');
  });
  bind('card-tool',(_,fields)=>{
    const r=cardComparison(num(fields,'days'),[0,1].map(i=>({medical:num(fields,i+'-medical'),max:num(fields,i+'-max'),cancel:num(fields,i+'-cancel'),excess:num(fields,i+'-excess')})));
    if (!r) return l('Complete both columns from your documents, entering 0 only for a confirmed zero amount.','Complétez les deux colonnes depuis vos documents ; saisissez 0 uniquement pour un montant nul confirmé.');
    const d = (n:number)=>n===0?'0':(n>0?'+':'−')+format(Math.abs(n));
    const exceeds=r.exceedsDuration.map((x,i)=>x?['A','B'][i]:'').filter(Boolean).join(', ');
    return l(`A minus B: medical limit ${d(r.medicalDifference)}, cancellation ${d(r.cancellationDifference)}, medical excess ${d(r.excessDifference)}. Trip exceeds maximum duration: ${exceeds||'neither'}. Other conditions still apply.`,`A moins B : plafond médical ${d(r.medicalDifference)}, annulation ${d(r.cancellationDifference)}, franchise médicale ${d(r.excessDifference)}. Durée dépassée : ${exceeds||'aucun'}. Les autres conditions s’appliquent.`);
  });
  const req=document.getElementById('req-select') as HTMLSelectElement|null;
  req?.addEventListener('change',()=>document.querySelectorAll<HTMLElement>('[data-req]').forEach(x=>x.hidden=x.dataset.req!==req.value));
  const sport=document.getElementById('sport-choice') as HTMLSelectElement|null;
  sport?.addEventListener('change',()=>document.querySelectorAll<HTMLElement>('[data-sport]').forEach(x=>x.hidden=sport.value!=='all'&&x.dataset.sport!==sport.value));
  document.querySelectorAll<HTMLElement>('.checklist').forEach(root=>{
    const checks=[...root.querySelectorAll<HTMLInputElement>('input[type=checkbox]')];
    const draw=()=>{root.querySelector('.out')!.textContent=l(`${checks.filter(x=>x.checked).length} of ${checks.length} items marked. This is not approval of coverage.`,`${checks.filter(x=>x.checked).length} sur ${checks.length} éléments cochés. Ceci ne valide pas la couverture.`);};
    root.addEventListener('change',draw);draw();
    root.querySelector('[data-print]')?.addEventListener('click',()=>window.print());
  });
}
