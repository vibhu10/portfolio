-- Limit the narrow team directory view to active team members only.
-- Keep its intentional definer behavior so team chat can enumerate members
-- without granting access to other users' full profile rows.
create or replace view public.team_directory with (security_barrier=true) as
 select user_id,full_name,avatar_url,job_title,role,status
 from public.profiles where status='active' and (select auth.uid()) is not null
 and (lower(coalesce((select auth.jwt()->>'email'),''))='kumar.vibhu.id@gmail.com' or public.is_active_team_member((select auth.uid())));
revoke all on public.team_directory from public,anon;
grant select on public.team_directory to authenticated;
