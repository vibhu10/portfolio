import {assertEquals,assertThrows} from 'https://deno.land/std@0.224.0/assert/mod.ts';
import {estimate,matchEvidence} from '../lib/acquisition.ts';
Deno.test('rank published project evidence, not invented skills',()=>{const a=matchEvidence('React and C++ and Python',[{name:'B',summary:'',tech:['React','C++']},{name:'A',summary:'',tech:['Java']}],['Python','Java']);assertEquals(a.ranked[0].project.name,'B');assertEquals(a.ranked[0].score,2);assertEquals(a.terms.sort(),['C++','Python','React'])});
Deno.test('avoid substring false positives',()=>{assertEquals(matchEvidence('JavaScript and MongoDB',[{name:'Java',summary:'',tech:['Java','Go']}],[]).terms,[])});
Deno.test('scope pricing deterministic and duplicate extras ignored',()=>{assertEquals(estimate('web',['auth','auth','deploy'],1000),{hours:120,days:19,min:102000,max:156000})});
Deno.test('invalid rates and service names rejected',()=>{assertThrows(()=>estimate('none',[],100));assertThrows(()=>estimate('web',[],-1));assertThrows(()=>estimate('web',[],Infinity))});
