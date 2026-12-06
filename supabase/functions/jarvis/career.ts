// Month-based dates are inclusive, except the current month is still in progress.
export type CareerRecord={start_date:string;end_date:string;visible?:boolean};
const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
export function monthIndex(value:string):number|null{
 const v=String(value||'').trim();let m=v.match(/^(\d{4})-(\d{1,2})(?:-\d{2})?$/);
 if(m){const y=Number(m[1]),n=Number(m[2]);return y>=1900&&y<=2200&&n>=1&&n<=12?y*12+n-1:null}
 m=v.match(/^([A-Za-z]{3,9})\s+(\d{4})$/);if(m){const n=months.indexOf(m[1].slice(0,3).toLowerCase()),y=Number(m[2]);return n>=0&&y>=1900&&y<=2200?y*12+n:null}
 return null;
}
export function careerMonths(records:CareerRecord[],now=new Date()){
 const current=now.getUTCFullYear()*12+now.getUTCMonth(),ranges:[number,number][]=[];
 for(const r of records){if(r.visible===false)continue;const start=monthIndex(r.start_date),end=/^(present|current|ongoing)$/i.test(r.end_date.trim())?current:monthIndex(r.end_date);
 if(start===null||end===null||start>end||start>=current)continue;
 const exclusive=Math.min(current,/^(present|current|ongoing)$/i.test(r.end_date.trim())?end:end+1);
 if(exclusive>start)ranges.push([start,exclusive]);}
 ranges.sort((a,b)=>a[0]-b[0]);let total=0,from=-1,to=-1;
 for(const [a,b] of ranges){if(a>to){if(from>=0)total+=to-from;from=a;to=b}else to=Math.max(to,b)}return total+(from>=0?to-from:0);
}
export function experienceLabel(total:number){const y=Math.floor(total/12),m=total%12;return total===0?'0 months':y===0?m+' mo':y+' yr'+(y===1?'':'s')+(m?' '+m+' mo':'')}
export function validCareerDates(start:string,end:string,now=new Date()){const a=monthIndex(start),current=now.getUTCFullYear()*12+now.getUTCMonth(),b=/^(present|current|ongoing)$/i.test(end.trim())?current:monthIndex(end);return a!==null&&b!==null&&a<=b&&a<=current&&b<=current}
export function sortCareer<T extends CareerRecord>(records:T[]){return [...records].sort((a,b)=>(monthIndex(b.start_date)??-1)-(monthIndex(a.start_date)??-1))}
