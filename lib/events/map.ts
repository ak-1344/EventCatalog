import type { EventRecord } from './types'

function asString(value: unknown): string {
  if (value == null) return ''
  return String(value)
}

function asNullableString(value: unknown): string | null {
  if (value == null || value === '') return null
  return String(value)
}

export function mapEventRow(row: Record<string, unknown>): EventRecord {
  const phones = Array.isArray(row.phone_numbers)
    ? row.phone_numbers.map((phone) => String(phone))
    : []

  return {
    id: asString(row.id),
    event_date: asString(row.event_date).slice(0, 10),
    event_time: asNullableString(row.event_time)?.slice(0, 8) ?? null,
    village_name: asString(row.village_name),
    person_incharge: asString(row.person_incharge),
    phone_numbers: phones,
    event_information: asString(row.event_information),
    additional_details: asNullableString(row.additional_details),
    created_at: asString(row.created_at),
    updated_at: asString(row.updated_at),
  }
}

export function dedupeEventsById(events: EventRecord[]): EventRecord[] {
  const seen = new Set<string>()
  const unique: EventRecord[] = []
  for (const event of events) {
    if (!event.id || seen.has(event.id)) continue
    seen.add(event.id)
    unique.push(event)
  }
  return unique
}
