-- Run after 001_create_events.sql for an existing project.
-- This removes the prior sign-in requirement and grants the anonymous role
-- the same catalog access as authenticated users.

alter table public.events enable row level security;

drop policy if exists "Authenticated users can read events" on public.events;
drop policy if exists "Authenticated users can insert events" on public.events;
drop policy if exists "Authenticated users can update events" on public.events;
drop policy if exists "Authenticated users can delete events" on public.events;
drop policy if exists "Public users can read events" on public.events;
drop policy if exists "Public users can insert events" on public.events;
drop policy if exists "Public users can update events" on public.events;
drop policy if exists "Public users can delete events" on public.events;

create policy "Public users can read events"
  on public.events for select to anon, authenticated using (true);
create policy "Public users can insert events"
  on public.events for insert to anon, authenticated with check (true);
create policy "Public users can update events"
  on public.events for update to anon, authenticated using (true) with check (true);
create policy "Public users can delete events"
  on public.events for delete to anon, authenticated using (true);

grant select, insert, update, delete on public.events to anon, authenticated;
grant execute on function public.normalize_village_name(text) to anon, authenticated;
grant execute on function public.event_matches_search(public.events, text) to anon, authenticated;
grant execute on function public.list_events(text, text, date, date, text, text, int, int) to anon, authenticated;
grant execute on function public.get_village_statistics() to anon, authenticated;
grant execute on function public.get_dashboard_stats() to anon, authenticated;
grant execute on function public.list_distinct_villages() to anon, authenticated;
