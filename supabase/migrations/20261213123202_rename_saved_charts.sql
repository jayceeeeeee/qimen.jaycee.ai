grant update (name) on public.qimen_saved_charts to authenticated;

create policy "Owners rename saved charts" on public.qimen_saved_charts
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
