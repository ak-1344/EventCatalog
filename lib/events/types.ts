export type EventRecord = {
  id: string
  event_date: string
  event_time: string | null
  village_name: string
  person_incharge: string
  phone_numbers: string[]
  event_information: string
  additional_details: string | null
  created_at: string
  updated_at: string
}

export type EventInput = {
  event_date: string
  event_time?: string | null
  village_name: string
  person_incharge: string
  phone_numbers: string[]
  event_information: string
  additional_details?: string | null
}

export type EventSortKey =
  | 'village_name'
  | 'person_incharge'
  | 'phone_numbers'
  | 'event_information'
  | 'additional_details'
  | 'event_date'

export type SortDirection = 'asc' | 'desc'

export type EventListQuery = {
  search?: string
  village?: string
  start?: string
  end?: string
  sort?: EventSortKey
  dir?: SortDirection
  page?: number
  pageSize?: number
}

export type EventListResult = {
  events: EventRecord[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export type VillageStatistic = {
  village_name: string
  village_key: string
  total_events: number
}

export type DashboardStats = {
  total_events: number
  total_villages: number
}

export type PdfMode = 'all' | 'filtered' | 'village'
export type PdfOrientation = 'portrait' | 'landscape'

export type PdfRequest = {
  mode: PdfMode
  orientation: PdfOrientation
  village?: string
  start?: string
  end?: string
  villages?: string[]
}
