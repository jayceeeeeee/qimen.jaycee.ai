alter table public.qimen_saved_charts
  add column layer_sources jsonb,
  add constraint qimen_saved_charts_layer_sources_present
    check (
      layer_sources is null
      or case when jsonb_typeof(layer_sources) = 'array'
        then jsonb_array_length(layer_sources) > 0 else false end
    );

grant delete on public.qimen_saved_charts to authenticated;

create policy "Owners delete saved charts" on public.qimen_saved_charts
  for delete to authenticated using (owner_id = (select auth.uid()));
