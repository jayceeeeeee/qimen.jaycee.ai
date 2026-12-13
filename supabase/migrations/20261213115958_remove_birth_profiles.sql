do $$
begin
  lock table public.qimen_saved_charts, public.qimen_birth_profiles in access exclusive mode;

  if exists (select from public.qimen_birth_profiles)
    or exists (select from public.qimen_saved_charts where cardinality(profile_ids) > 0) then
    raise exception 'Birth profiles or saved-chart references still exist';
  end if;

  -- Existing clients still submit an empty profile_ids array.
  alter policy "Owners insert saved charts for their profiles" on public.qimen_saved_charts
    with check (owner_id = (select auth.uid()) and cardinality(profile_ids) = 0);
  alter policy "Owners insert saved charts for their profiles" on public.qimen_saved_charts
    rename to "Owners insert saved charts";

  drop table public.qimen_birth_profiles;
end $$;
