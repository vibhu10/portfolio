-- Public job feed only: no AI key, private client data or automatic applications.
create table portfolio_private.radar_request (
 id integer primary key check(id=1), request_id bigint not null, requested_at timestamptz not null default now(), collected_at timestamptz
);
revoke all on portfolio_private.radar_request from public,anon,authenticated;
create or replace function portfolio_private.request_radar() returns bigint language plpgsql set search_path='' as $$
declare request bigint;
begin
 request:=net.http_get(url:='https://remotive.com/api/remote-jobs?search=developer&limit=50',timeout_milliseconds:=20000);
 insert into portfolio_private.radar_request(id,request_id) values(1,request)
 on conflict(id) do update set request_id=excluded.request_id,requested_at=now(),collected_at=null;
 return request;
end $$;
create or replace function portfolio_private.collect_radar() returns integer language plpgsql set search_path='' as $$
declare payload jsonb; results jsonb; req bigint;
begin
 select request_id into req from portfolio_private.radar_request where id=1 and collected_at is null and requested_at>now()-interval '1 hour';
 if req is null then return 0;end if;
 select content::jsonb into payload from net._http_response where id=req and status_code=200 and octet_length(content)<3000000;
 if payload is null or jsonb_typeof(payload->'jobs')<>'array' then return 0;end if;
 with raw as (
 select j,left(coalesce(j->>'title',''),180) title,left(coalesce(j->>'company_name',''),180) company,
 left(regexp_replace(coalesce(j->>'description',''),'<[^>]*>',' ','g'),700) description
 from jsonb_array_elements(payload->'jobs') j where j->>'url' like 'https://remotive.com/%' and coalesce(j->>'title','')<>'' limit 50
 ), matched as (
 select raw.*,(select count(distinct lower(name)) from public.skills where visible=true and length(name)>2 and strpos(lower(raw.title||' '||raw.description),lower(name))>0) hits from raw
 ), ranked as (
 select jsonb_build_object('id','remotive-'||(j->>'id'),'kind','job','title',title,'company',company,'source','Remotive','url',j->>'url','location',left(coalesce(j->>'candidate_required_location','Remote'),150),'description',description,'published_at',j->>'publication_date','score',least(98,45+hits*7),'reason','Published skills keyword match; review location and requirements') result from matched order by hits desc,title limit 20
 ) select coalesce(jsonb_agg(result),'[]'::jsonb) into results from ranked;
 insert into public.jarvis_scan(id,opportunities,updated_at) values(1,results,now()) on conflict(id) do update set opportunities=excluded.opportunities,updated_at=excluded.updated_at;
 update portfolio_private.radar_request set collected_at=now() where id=1;
 return jsonb_array_length(results);
end $$;
revoke all on function portfolio_private.request_radar(),portfolio_private.collect_radar() from public,anon,authenticated;
select cron.schedule('portfolio-v4-radar-fetch','17 3,15 * * *','select portfolio_private.request_radar();');
select cron.schedule('portfolio-v4-radar-collect','20 3,15 * * *','select portfolio_private.collect_radar();');
