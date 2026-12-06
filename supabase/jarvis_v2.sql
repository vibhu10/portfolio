-- Run once in Supabase SQL Editor before deploying the JARVIS v2 function.
begin;
create table if not exists public.jarvis_memory (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 notes text not null default '' check (char_length(notes)<=6000),
 updated_at timestamptz not null default now()
);
create table if not exists public.jarvis_quota (
 bucket text primary key,
 hour_start timestamptz not null,
 used integer not null check (used>=0)
);
alter table public.jarvis_memory enable row level security;
alter table public.jarvis_quota enable row level security;
revoke all on public.jarvis_memory,public.jarvis_quota from public,anon,authenticated;
grant select,insert,update,delete on public.jarvis_memory,public.jarvis_quota to service_role;
create or replace function public.jarvis_take_quota(p_bucket text,p_limit integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare v_used integer; v_hour timestamptz:=date_trunc('hour',now());
begin
 if p_limit<1 or p_limit>200 or length(p_bucket)>100 then return false; end if;
 insert into public.jarvis_quota as q(bucket,hour_start,used)
 values(p_bucket,v_hour,1)
 on conflict(bucket) do update set
 used=case when q.hour_start=v_hour then q.used+1 else 1 end,
 hour_start=v_hour
 where q.hour_start<>v_hour or q.used<p_limit
 returning used into v_used;
 return coalesce(v_used<=p_limit,false);
end $$;
revoke all on function public.jarvis_take_quota(text,integer) from public,anon,authenticated;
grant execute on function public.jarvis_take_quota(text,integer) to service_role;
create table if not exists public.jarvis_scan (
 id integer primary key check(id=1),
 opportunities jsonb not null default '[]'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.jarvis_scan enable row level security;
revoke all on public.jarvis_scan from public,anon,authenticated;
grant select,insert,update,delete on public.jarvis_scan to service_role;
commit;
