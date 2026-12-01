-- Run this in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  response jsonb not null
);

alter table public.survey_responses enable row level security;

-- Anyone can submit a response. Public clients cannot read or change responses.
drop policy if exists "Anyone can submit survey response" on public.survey_responses;
create policy "Anyone can submit survey response"
  on public.survey_responses for insert to anon, authenticated
  with check (
    jsonb_typeof(response) = 'object'
    and response ? 'frequency'
    and response ? 'favorite_app'
    and response ? 'age'
    and response ? 'gender'
    and response ? 'pairwise'
    and response ? 'ratings'
  );

-- Only accounts carrying role=admin in their protected app_metadata can view/edit.
drop policy if exists "Admins can read survey responses" on public.survey_responses;
create policy "Admins can read survey responses"
  on public.survey_responses for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update survey responses" on public.survey_responses;
create policy "Admins can update survey responses"
  on public.survey_responses for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

grant usage on schema public to anon, authenticated;
grant insert on public.survey_responses to anon, authenticated;
grant select, update on public.survey_responses to authenticated;
