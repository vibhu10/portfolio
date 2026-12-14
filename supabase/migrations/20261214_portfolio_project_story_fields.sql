-- Add editable project case-study fields. Existing RLS policies remain in place.
alter table public.projects add column if not exists challenge text not null default '', add column if not exists architecture text not null default '', add column if not exists development_history text[] not null default '{}'::text[];
