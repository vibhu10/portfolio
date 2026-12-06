-- Recovery snapshots are same-project logical copies, not offsite or media backups.
create table public.portfolio_snapshots(
 id bigint generated always as identity primary key, created_at timestamptz not null default now(),
 payload jsonb not null, row_counts jsonb not null
);
alter table public.portfolio_snapshots enable row level security;
revoke all on public.portfolio_snapshots from public,anon,authenticated;
grant select on public.portfolio_snapshots to authenticated;
grant select,insert,delete on public.portfolio_snapshots to service_role;
create policy snapshots_owner on public.portfolio_snapshots for select to authenticated using(lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com');
create or replace function portfolio_private.capture_snapshot() returns bigint language plpgsql set search_path='' as $$
declare t text; rows jsonb; payload jsonb:='{}'::jsonb; counts jsonb:='{}'::jsonb; snapshot_id bigint;
begin
 perform pg_advisory_xact_lock(503910223);
 foreach t in array array['site_content','projects','skills','experiences','portfolio_leads','os_items','client_workspaces','client_milestones','client_feedback','portfolio_publications'] loop
 execute format('select coalesce(jsonb_agg(to_jsonb(r)),''[]''::jsonb) from public.%I r',t) into rows;
 payload:=payload||jsonb_build_object(t,rows);counts:=counts||jsonb_build_object(t,jsonb_array_length(rows));
 end loop;
 if octet_length(payload::text)>20*1024*1024 then raise exception 'Snapshot exceeds 20 MB; use managed backups';end if;
 insert into public.portfolio_snapshots(payload,row_counts) values(payload,counts) returning id into snapshot_id;
 delete from public.portfolio_snapshots where created_at<now()-interval '14 days';
 return snapshot_id;
end $$;
revoke all on function portfolio_private.capture_snapshot() from public,anon,authenticated;
-- The database job executes as the migration owner, not a browser role.
create extension if not exists pg_cron;
select cron.schedule('portfolio-v4-daily-snapshot','15 2 * * *','select portfolio_private.capture_snapshot();');
select portfolio_private.capture_snapshot();
