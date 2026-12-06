import fs from 'node:fs';
const logos=JSON.parse(fs.readFileSync('node_modules/@iconify-json/logos/icons.json','utf8'));
const simple=JSON.parse(fs.readFileSync('node_modules/@iconify-json/simple-icons/icons.json','utf8'));
const map=JSON.parse(fs.readFileSync('lib/skill-logos.json','utf8'));
fs.mkdirSync('public/skill-logos',{recursive:true});
const missing=[];
for(const {key,brand,mono} of new Map(Object.values(map).map(x=>[x.key,x])).values()){
const pack=logos.icons[brand]?logos:simple;
const icon=pack.icons[pack===logos?brand:mono];
if(!icon){missing.push(key);continue}
let body=icon.body.replace(/currentColor/g,'#9fa9c6');
fs.writeFileSync('public/skill-logos/'+key+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(icon.width||pack.width||24)+' '+(icon.height||pack.height||24)+'">'+body+'</svg>');
}
console.log('Skill logos: missing assets will display text only:',missing.join(', '));
