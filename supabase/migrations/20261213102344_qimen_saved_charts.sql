create table public.qimen_birth_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  birth_instant timestamptz not null,
  time_zone text not null check (char_length(time_zone) between 1 and 100),
  created_at timestamptz not null default now()
);

create table public.qimen_saved_charts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  chart_instant timestamptz not null,
  time_zone text not null check (char_length(time_zone) between 1 and 100),
  layers jsonb not null check (jsonb_typeof(layers) = 'object'),
  profile_ids uuid[] not null default '{}' check (array_position(profile_ids, null) is null),
  created_at timestamptz not null default now()
);

create index qimen_birth_profiles_owner_created_idx on public.qimen_birth_profiles (owner_id, created_at desc);
create index qimen_saved_charts_owner_created_idx on public.qimen_saved_charts (owner_id, created_at desc);

alter table public.qimen_birth_profiles enable row level security;
alter table public.qimen_saved_charts enable row level security;

revoke all on public.qimen_birth_profiles, public.qimen_saved_charts from public, anon, authenticated;
grant select, insert on public.qimen_birth_profiles, public.qimen_saved_charts to authenticated;

create policy "Owners read birth profiles" on public.qimen_birth_profiles
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "Owners insert birth profiles" on public.qimen_birth_profiles
  for insert to authenticated with check (owner_id = (select auth.uid()));

create policy "Owners read saved charts" on public.qimen_saved_charts
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "Owners insert saved charts for their profiles" on public.qimen_saved_charts
  for insert to authenticated with check (
    owner_id = (select auth.uid())
    and profile_ids <@ array(
      select id from public.qimen_birth_profiles where owner_id = (select auth.uid())
    )
  );
