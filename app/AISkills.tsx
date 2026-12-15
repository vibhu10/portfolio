'use client';
import {useState} from 'react';
import TechIcon,{technologyKey} from './TechIcon';
import {technologyRoadmap} from '../lib/technologyCatalog';
const groups=[
{key:'ai',title:'AI & LLMs',description:'Intelligent applications and AI-powered workflows.',glyph:'✧'},
{key:'frontend',title:'Frontend',description:'Responsive, interactive product interfaces.',glyph:'⌘'},
{key:'backend',title:'Backend & APIs',description:'Reliable services, authentication and APIs.',glyph:'▤'},
{key:'mobile',title:'Mobile',description:'Native and cross-platform application development.',glyph:'▯'},
{key:'data',title:'Data & cloud',description:'Storage, analytics and infrastructure.',glyph:'◈'},
{key:'automation',title:'Automation & DevOps',description:'Integration, testing and delivery.',glyph:'⌁'},
{key:'other',title:'Engineering toolkit',description:'Supporting technologies and engineering practices.',glyph:'◇'}];
export function groupSkill(name:string,category:string){
const n=name.toLowerCase(),c=category.toLowerCase();
if(/react native|flutter|expo|ios|android|swift|kotlin/.test(n)||/mobile/.test(c))return 'mobile';
if(/openai|gemini|claude|llm|machine learning|artificial intelligence|ai[- ]|prompt|pytorch|tensorflow|langchain|langgraph|hugging face|rag|embeddings/.test(n)||/\bai\b|machine learning/.test(c))return 'ai';
if(/n8n|playwright|selenium|automation|docker|kubernetes|github actions|ci\/cd|nginx|git\b|testing/.test(n)||/automation|devops|test/.test(c))return 'automation';
if(/mongo|postgres|mysql|supabase|firebase|redis|aws|azure|digitalocean|cloud|database|sql|vercel|data/.test(n)||/database|cloud|data/.test(c))return 'data';
if(/react|next|html|css|typescript|javascript|tailwind|redux|vite|chakra|figma|bootstrap|frontend|mui|material ui/.test(n)||/front|ui|ux/.test(c))return 'frontend';
if(/node|express|python|fastapi|rest|api|jwt|graphql|auth|backend|webhook|stripe/.test(n)||/backend|server|api/.test(c))return 'backend';
return 'other';
}
function SkillLogo({name}:{name:string}){return <div className="tech-tile"><TechIcon name={name}/><span>{name}</span></div>}
export default function AISkills({skills,categories,query,onQuery}:{skills:string[];categories:Record<string,string>;query:string;onQuery:(v:string)=>void}){const[mode,setMode]=useState<'used'|'explore'>('used');const unique=Array.from(new Map(skills.map(n=>[technologyKey(n),n])).values()),q=query.trim().toLowerCase(),list=unique.filter(n=>n.toLowerCase().includes(q)),usedKeys=new Set(unique.map(technologyKey));const learning=technologyRoadmap.map(g=>({...g,items:g.items.filter(n=>!usedKeys.has(technologyKey(n))&&n.toLowerCase().includes(q))}));const count=technologyRoadmap.flatMap(g=>g.items).filter(n=>!usedKeys.has(technologyKey(n))).length;
return <section id="skills" className="pv-section tech-library"><div className="pv-section-head"><div><div className="pv-kicker">04 / ENGINEERING TOOLKIT</div><h2>Technology, <span>with purpose.</span></h2><p>Project-backed experience and a curated library of modern technologies.</p></div><label className="pv-search"><span>⌕</span><input aria-label="Search technologies" placeholder="Find a technology…" value={query} onChange={e=>onQuery(e.target.value)}/></label></div><div className="tech-switch"><button aria-pressed={mode==='used'} onClick={()=>setMode('used')}>Published stack <b>{unique.length}</b></button><button aria-pressed={mode==='explore'} onClick={()=>setMode('explore')}>Modern technology radar <b>{count}</b></button></div><p className="tech-note">{mode==='used'?'Technologies listed in the CMS and non-concept project records.':'Modern tools to explore and evaluate for future projects; not a claim of hands-on experience with every tool.'}</p>{mode==='used'?<div className="tech-group-grid">{groups.map(g=>{const names=list.filter(n=>groupSkill(n,categories[n]||'')===g.key);return names.length?<section className="tech-group" key={g.key}><header><div><h3>{g.title}</h3><p>{g.description}</p></div><span>{names.length}</span></header><div className="tech-tiles">{names.map(n=><SkillLogo key={n} name={n}/>)}</div></section>:null})}{!list.length&&<p>No technologies match your search.</p>}</div>:<div className="tech-group-grid">{learning.map(g=>g.items.length?<section className="tech-group" key={g.name}><header><h3>{g.name}</h3><span>{g.items.length}</span></header><div className="tech-tiles">{g.items.map(n=><SkillLogo key={n} name={n}/>)}</div></section>:null)}{!learning.some(g=>g.items.length)&&<p>No technologies match your search.</p>}</div>}</section>}
