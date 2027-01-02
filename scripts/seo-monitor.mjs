const base='https://voyavist.com';
const get = async url => {let r=await fetch(url,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'Voyavist SEO Monitor/1.0'}});return {status:r.status,url:r.url,body:await r.text(),robots:r.headers.get('x-robots-tag')||''};};
const sitemap=await get(base+'/sitemap.xml'), robots=await get(base+'/robots.txt');
if(sitemap.status!==200||robots.status!==200||!robots.body.includes(base+'/sitemap.xml')) throw Error('Sitemap or robots unavailable');
const urls=[...sitemap.body.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);
if(!urls.length||new Set(urls).size!==urls.length||urls.some(u=>!u.startsWith(base+'/')))throw Error('Invalid sitemap locations');
const problems=[],titles=new Map();
for(let i=0;i<urls.length;i+=5) await Promise.all(urls.slice(i,i+5).map(async url=>{
 try {
  const r=await get(url), b=r.body;
  const title=b.match(/<title>(.*?)<\/title>/is)?.[1];
  if(r.status!==200||r.url!==url)problems.push(url+' status/redirect '+r.status);
  if(!title||titles.has(title))problems.push(url+' missing/duplicate title '+title);
  titles.set(title,url);
  if(!b.includes('rel="canonical" href="'+url+'"'))problems.push(url+' canonical mismatch');
  if((b.match(/<h1(?:\s|>)/gi)||[]).length!==1)problems.push(url+' H1 count');
  if(/<meta[^>]*name="robots"[^>]*noindex/i.test(b)||/noindex/i.test(r.robots))problems.push(url+' noindex');
  for(const lang of ['en','fr','x-default'])if(!b.includes('hreflang="'+lang+'"'))problems.push(url+' missing '+lang);
 }catch(e){problems.push(url+' '+e.message)}
}));
console.log(JSON.stringify({checked:urls.length,problems},null,2));
if(problems.length)process.exitCode=1;
