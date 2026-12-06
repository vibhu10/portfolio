-- Additive owner-only CRM and revision history. Existing rows are retained.
create table if not exists public.portfolio_leads (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 inquiry_id uuid unique references public.contact_messages(id) on delete set null,
 name text not null check(char_length(name) between 1 and 120), email text not null check(char_length(email)<=254),
 scope text not null default '' check(char_length(scope)<=6000),
 stage text not null default 'new' check(stage in ('new','qualified','proposal','negotiation','won','lost')),
 follow_up date, meeting_at timestamptz, meeting_status text not null default 'not_requested' check(meeting_status in ('not_requested','requested','confirmed','completed','cancelled')),
 proposal text not null default '' check(char_length(proposal)<=15000),
 notes text not null default '' check(char_length(notes)<=6000),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.portfolio_leads enable row level security;
revoke all on public.portfolio_leads from public,anon,authenticated;
grant select,insert,update,delete on public.portfolio_leads to authenticated,service_role;
drop policy if exists portfolio_owner_leads on public.portfolio_leads;
create policy portfolio_owner_leads on public.portfolio_leads for all to authenticated using ((select auth.uid())=owner_id and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com') with check ((select auth.uid())=owner_id and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com');

create table if not exists public.portfolio_revisions (
 id bigint generated always as identity primary key, table_name text not null, row_key text not null, operation text not null, previous jsonb not null, created_at timestamptz not null default now()
);
alter table public.portfolio_revisions enable row level security;
revoke all on public.portfolio_revisions from public,anon,authenticated;
grant select on public.portfolio_revisions to authenticated;
grant select,insert,delete on public.portfolio_revisions to service_role;
drop policy if exists portfolio_owner_revisions on public.portfolio_revisions;
create policy portfolio_owner_revisions on public.portfolio_revisions for select to authenticated using (lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com');
create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public,anon,authenticated;
create or replace function portfolio_private.record_revision() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.portfolio_revisions(table_name,row_key,operation,previous) values(TG_TABLE_NAME,to_jsonb(OLD)->>'id',TG_OP,to_jsonb(OLD));
 if TG_OP='DELETE' then return OLD; end if; return NEW;
end $$;
revoke all on function portfolio_private.record_revision() from public,anon,authenticated;
do $$ declare t text; begin foreach t in array array['projects','experiences','skills','site_content'] loop
 execute format('drop trigger if exists portfolio_revision on public.%I',t);
 execute format('create trigger portfolio_revision before update or delete on public.%I for each row execute function portfolio_private.record_revision()',t);
 end loop; end $$;
-- Restrict previously unrestricted CMS, inbox and analytics access to active team profiles.
-- Existing owner and active manager roles retain their workflows; viewers cannot edit.
do $$ declare t text; policy text; begin
 foreach t in array array['projects','skills','experiences','site_content'] loop
 policy:='authenticated manage '||case when t='site_content' then 'site content' else t end;
 execute format('drop policy if exists %I on public.%I',policy,t);
 execute format('create policy %I on public.%I for all to authenticated using (lower((select auth.jwt()->>''email''))=''kumar.vibhu.id@gmail.com'' or exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.status=''active'' and p.role in (''owner'',''admin'',''manager'',''content_manager''))) with check (lower((select auth.jwt()->>''email''))=''kumar.vibhu.id@gmail.com'' or exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.status=''active'' and p.role in (''owner'',''admin'',''manager'',''content_manager'')))',policy,t);
 end loop;
 foreach t in array array['projects','skills','experiences'] loop
 policy:='public read visible '||t;
 execute format('drop policy if exists %I on public.%I',policy,t);
 execute format('create policy %I on public.%I for select to anon,authenticated using (visible=true)',policy,t);
 end loop;
end $$;
drop policy if exists "authenticated read contact messages" on public.contact_messages;
drop policy if exists "authenticated update contact messages" on public.contact_messages;
drop policy if exists "authenticated delete contact messages" on public.contact_messages;
create policy "team read contact messages" on public.contact_messages for select to authenticated using (lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com' or exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.status='active' and p.role in ('owner','admin','manager')));
create policy "team update contact messages" on public.contact_messages for update to authenticated using (lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com' or exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.status='active' and p.role in ('owner','admin','manager'))) with check (lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com' or exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.status='active' and p.role in ('owner','admin','manager')));
create policy "owner delete contact messages" on public.contact_messages for delete to authenticated using (lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com');
drop policy if exists "authenticated read analytics" on public.visitor_events;
drop policy if exists "authenticated delete analytics" on public.visitor_events;
create policy "team read analytics" on public.visitor_events for select to authenticated using (lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com' or exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.status='active' and p.permissions->>'view_analytics'='true'));
create policy "owner delete analytics" on public.visitor_events for delete to authenticated using (lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com');
create index if not exists portfolio_leads_owner_stage on public.portfolio_leads(owner_id,stage);
create index if not exists portfolio_revisions_recent on public.portfolio_revisions(created_at desc);

-- Protect actual files as well as project metadata; keep existing access-request avatar intake.
drop policy if exists "authenticated upload portfolio assets" on storage.objects;
drop policy if exists "authenticated update portfolio assets" on storage.objects;
drop policy if exists "authenticated delete portfolio assets" on storage.objects;
create policy "team upload portfolio assets" on storage.objects for insert to authenticated with check (bucket_id='portfolio' and (lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com' or exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.status='active' and p.permissions->>'upload_files'='true')));
create policy "team update portfolio assets" on storage.objects for update to authenticated using (bucket_id='portfolio' and (lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com' or exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.status='active' and p.permissions->>'upload_files'='true'))) with check (bucket_id='portfolio' and (lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com' or exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.status='active' and p.permissions->>'upload_files'='true')));
create policy "owner delete portfolio assets" on storage.objects for delete to authenticated using (bucket_id='portfolio' and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com');
