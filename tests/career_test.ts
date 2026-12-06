import {assertEquals} from 'https://deno.land/std@0.224.0/assert/mod.ts';
import {careerMonths,monthIndex,validCareerDates,experienceLabel,sortCareer} from '../supabase/functions/jarvis/career.ts';
const now=new Date('2026-12-06T00:00:00Z');
Deno.test('month parsing and date validation',()=>{assertEquals(monthIndex('Feb 2024'),monthIndex('2024-02'));assertEquals(monthIndex('2024-13'),null);assertEquals(validCareerDates('2025-04','2025-02',now),false);assertEquals(validCareerDates('2027-01','Present',now),false)});
Deno.test('merges overlaps, excludes gaps and hidden roles',()=>{assertEquals(careerMonths([{start_date:'2020-01',end_date:'2020-12'},{start_date:'2020-06',end_date:'2021-05'},{start_date:'2022-01',end_date:'2022-06'},{start_date:'2010-01',end_date:'2019-12',visible:false}],now),23)});
Deno.test('current role excludes unfinished current month',()=>{assertEquals(careerMonths([{start_date:'2026-01',end_date:'Present'}],now),11);assertEquals(experienceLabel(25),'2 yrs 1 mo')});
Deno.test('empty and invalid records are not fabricated',()=>{assertEquals(careerMonths([],now),0);assertEquals(careerMonths([{start_date:'bad',end_date:'Present'}],now),0)});
Deno.test('career display is newest first',()=>{assertEquals(sortCareer([{start_date:'2022-01',end_date:'2023-01'},{start_date:'2024-01',end_date:'Present'}])[0].start_date,'2024-01')});
