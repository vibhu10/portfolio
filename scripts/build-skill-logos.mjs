import fs from 'node:fs';
const logos=JSON.parse(fs.readFileSync('node_modules/@iconify-json/logos/icons.json','utf8'));
const simple=JSON.parse(fs.readFileSync('node_modules/@iconify-json/simple-icons/icons.json','utf8'));
const map=JSON.parse(fs.readFileSync('lib/skill-logos.json','utf8'));
fs.mkdirSync('public/skill-logos',{recursive:true});
function lookup(pack,key){let name=key;for(let i=0;i<4;i++){if(pack.icons[name])return pack.icons[name];if(!pack.aliases?.[name])return null;name=pack.aliases[name].parent}return null}
const missing=[];let generated=0;
for(const {key,brand,mono} of new Map(Object.values(map).map(x=>[x.key,x])).values()){
const b=lookup(logos,brand),s=lookup(simple,mono),icon=b||s,pack=b?logos:simple;
if(!icon){missing.push(key);continue}
const body=icon.body.replace(/currentColor/g,'#657c93');
fs.writeFileSync('public/skill-logos/'+key+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(icon.width||pack.width||24)+' '+(icon.height||pack.height||24)+'">'+body+'</svg>');generated++;
}
console.log('Generated '+generated+' logo assets. Unavailable brands use a neutral engineering symbol:',missing.join(', '));
