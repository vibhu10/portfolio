import {readdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {unzipSync} from 'fflate';
const ids=['jarvis','outreach','resume','radar','model-lab','voice','fitness','expense','study'];
const dir='public/showcases';
const archive='assets/showcase-gallery-pack.zip';
if(existsSync(archive)){
 const entries=unzipSync(readFileSync(archive));
 for(const [name,bytes] of Object.entries(entries)){
  if(!/^(jarvis|outreach)-(0[1-5])-[a-z0-9-]+\.webp$/.test(name))continue;
  if(bytes.length>2_000_000||String.fromCharCode(...bytes.subarray(0,4))!=='RIFF'||String.fromCharCode(...bytes.subarray(8,12))!=='WEBP')throw Error('Invalid WebP: '+name);
  writeFileSync(dir+'/'+name,bytes);
 }
}
const files=readdirSync(dir,{withFileTypes:true}).filter(x=>x.isFile()).map(x=>x.name);
const galleries={};
for(const id of ids){
 const pattern=new RegExp('^'+id+'-(\\d{2})-[a-z0-9-]+\\.(webp|png|jpe?g)$','i');
 const ordered=files.filter(n=>pattern.test(n)).sort((a,b)=>a.localeCompare(b,'en'));
 const unique=new Map();
 for(const name of ordered){const slot=pattern.exec(name)[1];if(!unique.has(slot))unique.set(slot,name);}
 const gallery=[...unique.values()].slice(0,20);
 if(gallery.length)galleries[id]=gallery.map(n=>'/portfolio/showcases/'+n);
}
writeFileSync('lib/showcase-gallery-assets.json',JSON.stringify(galleries,null,2)+'\n');
console.log('Showcase galleries:',Object.entries(galleries).map(([id,shots])=>id+': '+shots.length).join(', ')||'using existing preview assets');
