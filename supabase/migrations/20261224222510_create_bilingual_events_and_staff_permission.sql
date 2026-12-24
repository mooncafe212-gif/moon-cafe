create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 140),
  title_ar text not null default '',
  description text not null default '',
  description_ar text not null default '',
  event_type text not null default 'match' check (event_type = any(array['match','screening','special','other']::text[])),
  home_team text not null default '',
  home_team_ar text not null default '',
  away_team text not null default '',
  away_team_ar text not null default '',
  home_logo_url text not null default '',
  away_logo_url text not null default '',
  poster_url text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz,
  timezone text not null default 'Africa/Cairo',
  location text not null default '',
  status text not null default 'scheduled' check (status = any(array['scheduled','live','completed','cancelled']::text[])),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_valid_window check (ends_at is null or ends_at >= starts_at),
  constraint events_match_teams check (event_type <> 'match' or (char_length(btrim(home_team)) > 0 and char_length(btrim(away_team)) > 0))
);

create index if not exists events_public_schedule_idx
  on public.events (is_published, starts_at, sort_order);

alter table public.events enable row level security;
revoke all on table public.events from anon, authenticated;
grant select on table public.events to anon, authenticated;
grant insert, update, delete on table public.events to authenticated;

drop policy if exists "MOON public reads published events" on public.events;
create policy "MOON public reads published events"
  on public.events for select to anon, authenticated
  using (is_published = true);

drop policy if exists "MOON event editors manage events" on public.events;
create policy "MOON event editors manage events"
  on public.events for all to authenticated
  using (private.moon_has_permission('events.edit'))
  with check (private.moon_has_permission('events.edit'));

update public.staff_roles
set permissions = array_append(permissions, 'events.edit'),
    updated_at = now()
where slug = 'manager'
  and not ('events.edit' = any(permissions));

comment on table public.events is 'Bilingual MOON public events, including match fixtures with team logos and scheduled start times.';
