import type { SupabaseClient } from '@supabase/supabase-js'
import { AppError } from './errors'
import { mapEventRow, dedupeEventsById } from './map'
import type {
  DashboardStats,
  EventInput,
  EventListQuery,
  EventListResult,
  EventRecord,
  EventSortKey,
  PdfRequest,
  VillageStatistic,
} from './types'
import { normalizeVillageName } from './village'

const PAGE_SIZES = new Set([10, 25, 50, 100])
const SORT_KEYS = new Set<EventSortKey>([
  'village_name',
  'person_incharge',
  'phone_numbers',
  'event_information',
  'additional_details',
  'event_date',
])

function fail(error: { message?: string } | null, fallback: string): never {
  throw new AppError(error?.message || fallback, 'DATABASE_ERROR')
}

function requireId(id: string) {
  if (!id?.trim()) throw new AppError('A valid event id is required.', 'VALIDATION')
}

export async function createEvent(client: SupabaseClient, input: EventInput): Promise<EventRecord> {
  const { data, error } = await client
    .from('events')
    .insert({
      event_date: input.event_date,
      event_time: input.event_time || null,
      village_name: input.village_name,
      person_incharge: input.person_incharge,
      phone_numbers: input.phone_numbers,
      event_information: input.event_information,
      additional_details: input.additional_details || null,
    })
    .select('*')
    .single()

  if (error || !data) fail(error, 'The event could not be created.')
  return mapEventRow(data)
}

export async function getEventById(client: SupabaseClient, id: string): Promise<EventRecord | null> {
  requireId(id)
  const { data, error } = await client.from('events').select('*').eq('id', id).maybeSingle()
  if (error) fail(error, 'The event could not be loaded.')
  return data ? mapEventRow(data) : null
}

export async function updateEvent(
  client: SupabaseClient,
  id: string,
  input: EventInput,
): Promise<EventRecord> {
  requireId(id)
  const { data, error } = await client
    .from('events')
    .update({
      event_date: input.event_date,
      event_time: input.event_time || null,
      village_name: input.village_name,
      person_incharge: input.person_incharge,
      phone_numbers: input.phone_numbers,
      event_information: input.event_information,
      additional_details: input.additional_details || null,
    })
    .eq('id', id)
    .select('*')
    .single()

  if (error || !data) fail(error, 'The event could not be updated.')
  return mapEventRow(data)
}

export async function deleteEvent(client: SupabaseClient, id: string): Promise<void> {
  requireId(id)
  const { error } = await client.from('events').delete().eq('id', id)
  if (error) fail(error, 'The event could not be deleted.')
}

export async function getEvents(client: SupabaseClient): Promise<EventRecord[]> {
  const { data, error } = await client
    .from('events')
    .select('*')
    .order('event_date', { ascending: false })
    .order('id', { ascending: true })

  if (error) fail(error, 'Events could not be loaded.')
  return dedupeEventsById((data ?? []).map(mapEventRow))
}

export async function getTotalEvents(client: SupabaseClient): Promise<number> {
  const { count, error } = await client.from('events').select('id', { count: 'exact', head: true })
  if (error) fail(error, 'Event totals could not be loaded.')
  return count ?? 0
}

export async function getTotalVillages(client: SupabaseClient): Promise<number> {
  const stats = await getDashboardStats(client)
  return stats.total_villages
}

export async function getDashboardStats(client: SupabaseClient): Promise<DashboardStats> {
  const { data, error } = await client.rpc('get_dashboard_stats')
  if (error) fail(error, 'Dashboard statistics could not be loaded.')
  const row = Array.isArray(data) ? data[0] : data
  return {
    total_events: Number(row?.total_events ?? 0),
    total_villages: Number(row?.total_villages ?? 0),
  }
}

export async function getVillageStatistics(client: SupabaseClient): Promise<VillageStatistic[]> {
  const { data, error } = await client.rpc('get_village_statistics')
  if (error) fail(error, 'Village statistics could not be loaded.')
  return (data ?? []).map((row: Record<string, unknown>) => ({
    village_name: String(row.village_name ?? ''),
    village_key: String(row.village_key ?? normalizeVillageName(String(row.village_name ?? ''))),
    total_events: Number(row.total_events ?? 0),
  }))
}

export async function getDistinctVillages(client: SupabaseClient): Promise<VillageStatistic[]> {
  const { data, error } = await client.rpc('list_distinct_villages')
  if (error) fail(error, 'Village list could not be loaded.')
  return (data ?? []).map((row: Record<string, unknown>) => ({
    village_name: String(row.village_name ?? ''),
    village_key: String(row.village_key ?? ''),
    total_events: 0,
  }))
}

export async function getRecentEvents(client: SupabaseClient, limit = 4): Promise<EventRecord[]> {
  const { data, error } = await client
    .from('events')
    .select('*')
    .order('event_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) fail(error, 'Recent events could not be loaded.')
  return (data ?? []).map(mapEventRow)
}

export async function searchEvents(
  client: SupabaseClient,
  query: EventListQuery,
): Promise<EventListResult> {
  return filterEvents(client, query)
}

export async function filterEvents(
  client: SupabaseClient,
  query: EventListQuery,
): Promise<EventListResult> {
  const pageSize = PAGE_SIZES.has(query.pageSize ?? 10) ? (query.pageSize ?? 10) : 10
  const page = Math.max(query.page ?? 1, 1)
  const sort = SORT_KEYS.has(query.sort ?? 'event_date') ? (query.sort ?? 'event_date') : 'event_date'
  const dir = query.dir === 'asc' ? 'asc' : 'desc'
  const offset = (page - 1) * pageSize

  const { data, error } = await client.rpc('list_events', {
    p_search: query.search?.trim() || null,
    p_village: query.village?.trim() || null,
    p_start: query.start || null,
    p_end: query.end || null,
    p_sort: sort,
    p_dir: dir,
    p_offset: offset,
    p_limit: pageSize,
  })

  if (error) fail(error, 'Events could not be searched.')

  const rows = (data ?? []) as Array<Record<string, unknown>>
  const total = Number(rows[0]?.total_count ?? 0)
  const events = dedupeEventsById(rows.map(mapEventRow))

  return {
    events,
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  }
}

export async function getCatalogueEvents(
  client: SupabaseClient,
  request: PdfRequest,
): Promise<EventRecord[]> {
  if (request.mode === 'all') {
    return getEvents(client)
  }

  if (request.mode === 'filtered') {
    const result = await client.rpc('list_events', {
      p_search: null,
      p_village: request.village?.trim() || null,
      p_start: request.start || null,
      p_end: request.end || null,
      p_sort: 'event_date',
      p_dir: 'desc',
      p_offset: 0,
      p_limit: 100000,
    })
    if (result.error) fail(result.error, 'Catalogue events could not be loaded.')
    return dedupeEventsById((result.data ?? []).map(mapEventRow))
  }

  const selected = [...new Set((request.villages ?? []).map((name) => name.trim()).filter(Boolean))]
  if (selected.length === 0) {
    return getEvents(client)
  }

  const batches = await Promise.all(
    selected.map(async (village) => {
      const result = await client.rpc('list_events', {
        p_search: null,
        p_village: village,
        p_start: null,
        p_end: null,
        p_sort: 'event_date',
        p_dir: 'desc',
        p_offset: 0,
        p_limit: 100000,
      })
      if (result.error) fail(result.error, 'Village catalogue events could not be loaded.')
      return (result.data ?? []).map(mapEventRow)
    }),
  )

  return dedupeEventsById(batches.flat())
}
