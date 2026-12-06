import type { EventRecord, PdfMode, PdfRequest } from '@/lib/events/types'
import { dedupeEventsById } from '@/lib/events/map'

export function preparePdfDataset(events: EventRecord[]): EventRecord[] {
  return dedupeEventsById(events)
}

export function pdfTitle(request: PdfRequest): string {
  if (request.mode === 'village') {
    const names = [...new Set((request.villages ?? []).map((name) => name.trim()).filter(Boolean))]
    if (names.length === 1) return names[0]
    if (names.length > 1) return names.join(', ')
  }
  return 'Event Catalog'
}

export function serialNumbers(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index + 1)
}

export function isValidPdfMode(mode: string): mode is PdfMode {
  return mode === 'all' || mode === 'filtered' || mode === 'village'
}
