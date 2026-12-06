// Public URLs only; no credentials are ever forwarded to third-party targets.
const base='https://vibhu10.github.io/portfolio/';
const allowed=new Set(['vibhu10.github.io','github.com','birdseyemarkets.com','www.birdseyemarkets.com','informed.pro','www.informed.pro','albert.docintel.app','iffbvvkgauxjqylrfgfd.supabase.co']);
const targets=new Set(['','resume/','recruiter/','client/','insights/','admin/','sitemap.xml'].map(p=>base+p));
function safe(raw){try{const u=new URL(raw);return u.protocol==='https:'&&allowed.has(u.hostname)&&!u.username&&!u.password&&!u.port&&!u.search?u.href:null}catch{return null}}
let skipped=0;
const url=process.env.PORTFOLIO_DB_URL,key=process.env.PORTFOLIO_PUBLIC_KEY;
if(url&&key){const u=new URL(url);if(u.hostname==='iffbvvkgauxjqylrfgfd.supabase.co'&&u.protocol==='https:'){
 const r=await fetch(u.origin+'/rest/v1/projects?visible=eq.true&select=live_url,github_url,screenshots',{headers:{apikey:key,Authorization:'Bearer '+key},redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('Public portfolio metadata unavailable: '+r.status);
 for(const row of (await r.json()).slice(0,100))for(const value of [row.live_url,row.github_url,...(row.screenshots||[])]){if(!value)continue;const checked=safe(value);if(checked)targets.add(checked);else skipped++}
}}
let broken=0;for(const target of [...targets].slice(0,150)){try{let r=await fetch(target,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(10000)});if(r.status===405||r.status===501){r=await fetch(target,{method:'GET',redirect:'manual',headers:{Range:'bytes=0-0'},signal:AbortSignal.timeout(10000)});await r.body?.cancel()}const u=new URL(target);if(r.status>=400){broken++;console.log('Review HTTP '+r.status+' '+u.origin+u.pathname)}else if(r.status>=300)console.log('Redirect: '+u.origin+u.pathname);else console.log('OK '+r.status+' '+u.origin+u.pathname)}catch{broken++;console.log('Connection failed: '+new URL(target).hostname)}}
console.log('Skipped non-allowlisted or query-string URLs: '+skipped);if(broken)process.exitCode=1;
