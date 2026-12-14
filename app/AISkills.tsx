'use client';
import {useState} from 'react';
import logos from '../lib/skill-logos.json';
import {focusAreas} from '../lib/ai-showcases';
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
const dictionary=logos as Record<string,{key:string;brand:string;mono:string}>;
function SkillLogo({name}:{name:string}){const key=name.toLowerCase().replace(/[^a-z0-9]/g,'');const logo=dictionary[key];const [failed,setFailed]=useState(false);return <div className="pv-skill"><div className="ai-logo-wrap">{logo&&!failed?<img src={'/portfolio/skill-logos/'+logo.key+'.svg'} alt="" loading="lazy" onError={()=>setFailed(true)}/>:<span className="skill-initial" aria-hidden="true">{name.split(/[^A-Za-z0-9]+/).filter(Boolean).slice(0,2).map(s=>s[0]?.toUpperCase()).join('')||'◇'}</span>}</div><span>{name}</span></div>}
export default function AISkills({skills,categories,query,onQuery}:{skills:string[];categories:Record<string,string>;query:string;onQuery:(v:string)=>void}){
const list=skills.filter(n=>n.toLowerCase().includes(query.trim().toLowerCase()));
const roadmap=focusAreas.filter(n=>!skills.some(s=>s.toLowerCase()===n.toLowerCase()));
return <section id="skills" className="pv-section ai-skills"><div className="ai-skills-heading"><div className="pv-kicker">04 / TECHNOLOGY STACK</div><h2>Engineering for the <span>AI era.</span></h2><p>Product development, intelligent workflows, mobile applications and production infrastructure.</p><label className="pv-search"><span>⌕</span><input aria-label="Search technologies" placeholder="Find a technology…" value={query} onChange={e=>onQuery(e.target.value)}/></label></div><div className="ai-skill-sections">{groups.map(g=>{const names=list.filter(n=>groupSkill(n,categories[n]||'')===g.key);if(!names.length)return null;return <section className={'pv-skill-group ai-skill-card ai-'+g.key} key={g.key}><header><span className="ai-category-glyph" aria-hidden="true">{g.glyph}</span><div><h3>{g.title}</h3><p>{g.description}</p></div><small>{names.length}</small></header><div className="pv-skill-grid">{names.map(n=><SkillLogo key={n} name={n}/>)}</div></section>})}</div>{!list.length&&<p className="pv-empty">No matching technologies.</p>}<section className="ai-roadmap"><div className="pv-kicker">EMERGING TECHNOLOGIES / LEARNING ROADMAP</div><h3>Next-generation AI focus areas</h3><p>Technologies and methods selected for continued learning and upcoming projects, not claims of completed professional experience.</p><div className="ai-roadmap-grid">{roadmap.map(n=><SkillLogo name={n} key={n}/>)}</div></section></section>
}
