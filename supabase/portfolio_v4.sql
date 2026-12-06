-- V4: private business records and client-visible project workspace.
create table public.os_items (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check(kind in ('task','invoice','income','expense','contract','note','blog','testimonial')),
 title text not null check(char_length(title) between 1 and 180),
 body text not null default '' check(char_length(body)<=20000),
 amount numeric(14,2) check(amount>=0), currency text not null default 'INR' check(currency in ('INR','USD','EUR','GBP')),
 status text not null default 'draft' check(status in ('draft','open','complete','paid','cancelled')),
 due_on date, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.client_workspaces(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 client_id uuid not null references auth.users(id) on delete cascade,
 client_access boolean not null default true,
 title text not null check(char_length(title) between 1 and 180),
 summary text not null default '' check(char_length(summary)<=8000),
 status text not null default 'planned' check(status in ('planned','active','review','complete','paused')),
 created_at timestamptz not null default now()
);
create table public.client_milestones(
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.client_workspaces(id) on delete cascade,
 title text not null check(char_length(title) between 1 and 180),
 description text not null default '' check(char_length(description)<=8000),
 due_on date,status text not null default 'planned' check(status in ('planned','active','review','complete')),
 created_at timestamptz not null default now()
);
create table public.client_feedback(
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.client_workspaces(id) on delete cascade,
 author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check(kind in ('message','change_request','approval')),
 message text not null check(char_length(message) between 1 and 4000),
 milestone_id uuid references public.client_milestones(id) on delete set null,
 created_at timestamptz not null default now()
);
alter table public.os_items enable row level security;
alter table public.client_workspaces enable row level security;
alter table public.client_milestones enable row level security;
alter table public.client_feedback enable row level security;
revoke all on public.os_items,public.client_workspaces,public.client_milestones,public.client_feedback from public,anon,authenticated;
grant select,insert,update,delete on public.os_items,public.client_workspaces,public.client_milestones to authenticated,service_role;
grant select,insert on public.client_feedback to authenticated,service_role;
create policy os_owner on public.os_items for all to authenticated using(owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com') with check(owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com');
create policy workspace_owner on public.client_workspaces for all to authenticated using(owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com') with check(owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com');
create policy workspace_client_read on public.client_workspaces for select to authenticated using(client_id=(select auth.uid()) and client_access);
create policy milestone_owner on public.client_milestones for all to authenticated using(exists(select 1 from public.client_workspaces w where w.id=workspace_id and w.owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com')) with check(exists(select 1 from public.client_workspaces w where w.id=workspace_id and w.owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com'));
create policy milestone_client_read on public.client_milestones for select to authenticated using(exists(select 1 from public.client_workspaces w where w.id=workspace_id and w.client_id=(select auth.uid()) and w.client_access));
create policy feedback_read on public.client_feedback for select to authenticated using(exists(select 1 from public.client_workspaces w where w.id=workspace_id and ((w.client_id=(select auth.uid()) and w.client_access) or (w.owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com'))));
create policy feedback_insert on public.client_feedback for insert to authenticated with check(author_id=(select auth.uid()) and exists(select 1 from public.client_workspaces w where w.id=workspace_id and ((w.client_id=(select auth.uid()) and w.client_access) or (w.owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com' and kind='message'))) and (milestone_id is null or exists(select 1 from public.client_milestones m where m.id=milestone_id and m.workspace_id=client_feedback.workspace_id)) and (kind<>'approval' or milestone_id is not null));
create index client_workspaces_client_idx on public.client_workspaces(client_id);
create index client_milestones_workspace_idx on public.client_milestones(workspace_id);
create index client_feedback_workspace_idx on public.client_feedback(workspace_id,created_at);
create index os_items_owner_idx on public.os_items(owner_id,kind);
-- Resolve only an explicitly entered, verified existing account, only for the owner.
create or replace function public.resolve_portfolio_client(p_email text) returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid;
begin
 if (select auth.uid()) is null or lower(coalesce((select auth.jwt()->>'email'),''))<>'kumar.vibhu.id@gmail.com' then raise exception 'Owner required' using errcode='42501';end if;
 select id into result from auth.users where lower(email)=lower(trim(p_email)) and email_confirmed_at is not null limit 1;
 return result;
end $$;
revoke all on function public.resolve_portfolio_client(text) from public,anon,authenticated;
grant execute on function public.resolve_portfolio_client(text) to authenticated;

-- Private client files. Only current workspace participants may read; only the owner may upload/remove.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('portfolio-client-files','portfolio-client-files',false,20971520,array['application/pdf','application/zip','application/x-zip-compressed','image/png','image/jpeg','image/webp','text/plain','text/csv','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict(id) do nothing;
create policy client_file_read on storage.objects for select to authenticated using(bucket_id='portfolio-client-files' and exists(select 1 from public.client_workspaces w where w.id::text=(storage.foldername(name))[1] and ((w.client_id=(select auth.uid()) and w.client_access) or (w.owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com'))));
create policy client_file_upload on storage.objects for insert to authenticated with check(bucket_id='portfolio-client-files' and exists(select 1 from public.client_workspaces w where w.id::text=(storage.foldername(name))[1] and w.owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com'));
create policy client_file_remove on storage.objects for delete to authenticated using(bucket_id='portfolio-client-files' and exists(select 1 from public.client_workspaces w where w.id::text=(storage.foldername(name))[1] and w.owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com'));

-- Only explicitly published copy is public. Private OS drafts never become public by themselves.
create table public.portfolio_publications (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check(kind in ('blog','testimonial')),
 title text not null check(char_length(title) between 1 and 180), body text not null check(char_length(body) between 1 and 20000),
 attribution text not null default '' check(char_length(attribution)<=180),
 published boolean not null default false, consent_confirmed boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check (kind<>'testimonial' or not published or consent_confirmed)
);
alter table public.portfolio_publications enable row level security;
revoke all on public.portfolio_publications from public,anon,authenticated;
grant select on public.portfolio_publications to anon,authenticated;
grant insert,update,delete on public.portfolio_publications to authenticated,service_role;
create policy publications_public_read on public.portfolio_publications for select to anon,authenticated using(published);
create policy publications_owner on public.portfolio_publications for all to authenticated using(owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com') with check(owner_id=(select auth.uid()) and lower((select auth.jwt()->>'email'))='kumar.vibhu.id@gmail.com');
