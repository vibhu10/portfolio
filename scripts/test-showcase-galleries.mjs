import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=mkdtempSync(join(tmpdir(),'showcase-gallery-'));
try{
 mkdirSync(join(root,'public/showcases'),{recursive:true});mkdirSync(join(root,'lib'));
 for(const name of ['jarvis.svg','jarvis-05-mobile.webp','jarvis-02-chat.webp','jarvis-01-voice.webp','jarvis-04-memory.webp','jarvis-03-workflow.webp','outreach-01-overview.png','jarvis-01-duplicate.webp','unknown-01-test.webp','jarvis-not-a-slot.webp'])writeFileSync(join(root,'public/showcases',name),'fixture');
 execFileSync(process.execPath,[fileURLToPath(new URL('./build-showcase-galleries.mjs',import.meta.url))],{cwd:root});
 const result=JSON.parse(readFileSync(join(root,'lib/showcase-gallery-assets.json'),'utf8'));
 assert.equal(result.jarvis.length,5);
 assert.match(result.jarvis[0],/jarvis-01-/);
 assert.match(result.jarvis[4],/jarvis-05-/);
 assert.equal(result.outreach.length,1);
 assert.equal(result.unknown,undefined);
 assert.equal(result.resume,undefined);
 console.log('Gallery asset ordering, duplicate-slot handling and fallback checks passed');
}finally{rmSync(root,{recursive:true,force:true})}
