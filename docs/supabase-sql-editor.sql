-- Event Catalog — primary schema
-- Execute this file in the Supabase SQL Editor if you are not using the CLI.

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.normalize_village_name(input text)
returns text
language sql
immutable
parallel safe
as $$
  select lower(trim(regexp_replace(normalize(coalesce(input, ''), nfc), '\s+', ' ', 'g')));
$$;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  event_date date not null,
  event_time time without time zone,
  village_name text not null,
  person_incharge text not null,
  phone_numbers text[] not null,
  event_information text not null,
  additional_details text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint events_village_name_not_blank check (length(trim(village_name)) > 0),
  constraint events_person_incharge_not_blank check (length(trim(person_incharge)) > 0),
  constraint events_information_not_blank check (length(trim(event_information)) > 0),
  constraint events_phone_numbers_not_empty check (cardinality(phone_numbers) > 0)
);

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
before update on public.events
for each row
execute procedure public.set_updated_at();

create index if not exists events_event_date_idx on public.events (event_date desc);
create index if not exists events_created_at_idx on public.events (created_at desc);
create index if not exists events_village_name_idx on public.events (village_name);
create index if not exists events_village_normalized_idx on public.events (public.normalize_village_name(village_name));
create index if not exists events_person_incharge_idx on public.events (person_incharge);
create index if not exists events_village_trgm_idx on public.events using gin (village_name gin_trgm_ops);
create index if not exists events_person_trgm_idx on public.events using gin (person_incharge gin_trgm_ops);
create index if not exists events_info_trgm_idx on public.events using gin (event_information gin_trgm_ops);
create index if not exists events_details_trgm_idx on public.events using gin (additional_details gin_trgm_ops);
create index if not exists events_phone_numbers_gin_idx on public.events using gin (phone_numbers);

alter table public.events enable row level security;

drop policy if exists "Authenticated users can read events" on public.events;
drop policy if exists "Public users can read events" on public.events;
create policy "Public users can read events"
  on public.events
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users can insert events" on public.events;
drop policy if exists "Public users can insert events" on public.events;
create policy "Public users can insert events"
  on public.events
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated users can update events" on public.events;
drop policy if exists "Public users can update events" on public.events;
create policy "Public users can update events"
  on public.events
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete events" on public.events;
drop policy if exists "Public users can delete events" on public.events;
create policy "Public users can delete events"
  on public.events
  for delete
  to anon, authenticated
  using (true);

create or replace function public.event_matches_search(e public.events, q text)
returns boolean
language sql
stable
parallel safe
as $$
  select
    q is null
    or length(trim(q)) = 0
    or e.village_name ilike '%' || q || '%'
    or e.person_incharge ilike '%' || q || '%'
    or e.event_information ilike '%' || q || '%'
    or coalesce(e.additional_details, '') ilike '%' || q || '%'
    or coalesce(e.event_date::text, '') ilike '%' || q || '%'
    or coalesce(e.event_time::text, '') ilike '%' || q || '%'
    or array_to_string(e.phone_numbers, ',') ilike '%' || q || '%';
$$;

create or replace function public.list_events(
  p_search text default null,
  p_village text default null,
  p_start date default null,
  p_end date default null,
  p_sort text default 'event_date',
  p_dir text default 'desc',
  p_offset int default 0,
  p_limit int default 10
)
returns table (
  id uuid,
  event_date date,
  event_time time,
  village_name text,
  person_incharge text,
  phone_numbers text[],
  event_information text,
  additional_details text,
  created_at timestamptz,
  updated_at timestamptz,
  total_count bigint
)
language plpgsql
stable
security invoker
as $$
declare
  sort_key text := lower(coalesce(p_sort, 'event_date'));
  sort_dir text := lower(coalesce(p_dir, 'desc'));
  search_term text := nullif(trim(coalesce(p_search, '')), '');
  village_key text := nullif(public.normalize_village_name(p_village), '');
begin
  if sort_key not in ('village_name', 'person_incharge', 'phone_numbers', 'event_information', 'additional_details', 'event_date') then
    sort_key := 'event_date';
  end if;
  if sort_dir not in ('asc', 'desc') then
    sort_dir := 'desc';
  end if;

  return query
  with filtered as (
    select e.*
    from public.events e
    where public.event_matches_search(e, search_term)
      and (village_key is null or public.normalize_village_name(e.village_name) = village_key)
      and (p_start is null or e.event_date >= p_start)
      and (p_end is null or e.event_date <= p_end)
  )
  select
    f.id,
    f.event_date,
    f.event_time,
    f.village_name,
    f.person_incharge,
    f.phone_numbers,
    f.event_information,
    f.additional_details,
    f.created_at,
    f.updated_at,
    count(*) over() as total_count
  from filtered f
  order by
    case when sort_key = 'village_name' and sort_dir = 'asc' then f.village_name end asc,
    case when sort_key = 'village_name' and sort_dir = 'desc' then f.village_name end desc,
    case when sort_key = 'person_incharge' and sort_dir = 'asc' then f.person_incharge end asc,
    case when sort_key = 'person_incharge' and sort_dir = 'desc' then f.person_incharge end desc,
    case when sort_key = 'phone_numbers' and sort_dir = 'asc' then array_to_string(f.phone_numbers, ',') end asc,
    case when sort_key = 'phone_numbers' and sort_dir = 'desc' then array_to_string(f.phone_numbers, ',') end desc,
    case when sort_key = 'event_information' and sort_dir = 'asc' then f.event_information end asc,
    case when sort_key = 'event_information' and sort_dir = 'desc' then f.event_information end desc,
    case when sort_key = 'additional_details' and sort_dir = 'asc' then coalesce(f.additional_details, '') end asc,
    case when sort_key = 'additional_details' and sort_dir = 'desc' then coalesce(f.additional_details, '') end desc,
    case when sort_key = 'event_date' and sort_dir = 'asc' then f.event_date end asc,
    case when sort_key = 'event_date' and sort_dir = 'desc' then f.event_date end desc,
    f.event_time asc nulls last,
    f.id asc
  offset greatest(p_offset, 0)
  limit greatest(least(coalesce(p_limit, 10), 500), 1);
end;
$$;

create or replace function public.get_village_statistics()
returns table (
  village_name text,
  village_key text,
  total_events bigint
)
language sql
stable
security invoker
as $$
  select
    (array_agg(e.village_name order by e.created_at desc, e.id desc))[1] as village_name,
    public.normalize_village_name(e.village_name) as village_key,
    count(*)::bigint as total_events
  from public.events e
  group by public.normalize_village_name(e.village_name);
$$;

create or replace function public.get_dashboard_stats()
returns table (
  total_events bigint,
  total_villages bigint
)
language sql
stable
security invoker
as $$
  select
    count(*)::bigint as total_events,
    count(distinct public.normalize_village_name(village_name))::bigint as total_villages
  from public.events;
$$;

create or replace function public.list_distinct_villages()
returns table (
  village_name text,
  village_key text
)
language sql
stable
security invoker
as $$
  select
    (array_agg(e.village_name order by e.created_at desc, e.id desc))[1] as village_name,
    public.normalize_village_name(e.village_name) as village_key
  from public.events e
  group by public.normalize_village_name(e.village_name)
  order by 1;
$$;

grant execute on function public.normalize_village_name(text) to anon, authenticated;
grant execute on function public.event_matches_search(public.events, text) to anon, authenticated;
grant execute on function public.list_events(text, text, date, date, text, text, int, int) to anon, authenticated;
grant execute on function public.get_village_statistics() to anon, authenticated;
grant execute on function public.get_dashboard_stats() to anon, authenticated;
grant execute on function public.list_distinct_villages() to anon, authenticated;

grant select, insert, update, delete on public.events to anon, authenticated;
