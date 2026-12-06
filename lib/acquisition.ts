export type Evidence={name:string;tech:string[];summary:string;role?:string[]};
export function matchEvidence(query:string,projects:Evidence[],skills:string[]){
 const q=query.toLowerCase();const norm=(s:string)=>s.toLowerCase().trim();const matches=(skill:string)=>{const v=norm(skill);if(!v||v.length<2)return false;const escaped=v.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');return new RegExp('(^|[^a-z0-9])'+escaped+'(?=$|[^a-z0-9])','i').test(q)};
 const terms=[...new Set([...skills,...projects.flatMap(p=>p.tech||[])])].filter(matches);
 const ranked=projects.map(p=>({project:p,matched:(p.tech||[]).filter(t=>terms.some(s=>norm(s)===norm(t))),score:(p.tech||[]).filter(matches).length})).sort((a,b)=>b.score-a.score||a.project.name.localeCompare(b.project.name));
 return {terms,ranked};
}
export const services=[{id:'landing',name:'Marketing website',days:5,hours:30},{id:'web',name:'Web application',days:15,hours:100},{id:'mobile',name:'Mobile application',days:20,hours:140},{id:'automation',name:'AI / automation',days:10,hours:60}];
export const extras=[{id:'auth',name:'Authentication & accounts',hours:12,days:2},{id:'payments',name:'Payments integration',hours:16,days:3},{id:'dashboard',name:'Admin dashboard',hours:24,days:4},{id:'ai',name:'AI integration',hours:24,days:4},{id:'deploy',name:'Deployment & handover',hours:8,days:2}];
export function estimate(service:string,selected:string[],rate:number){const base=services.find(s=>s.id===service);if(!base||!Number.isFinite(rate)||rate<0||rate>100000)throw Error('Invalid estimate inputs');const chosen=extras.filter(e=>selected.includes(e.id)),hours=base.hours+chosen.reduce((a,b)=>a+b.hours,0),days=base.days+chosen.reduce((a,b)=>a+b.days,0);return {hours,days,min:Math.round(hours*rate*.85),max:Math.round(hours*rate*1.3)}}
