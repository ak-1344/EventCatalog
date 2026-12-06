import { describe, expect, it } from 'vitest'
import { pdfHeaders } from '@/lib/pdf/render'
import { pdfTitle, preparePdfDataset, serialNumbers } from '@/lib/pdf/dataset'
import type { EventRecord } from '@/lib/events/types'

function event(partial: Partial<EventRecord> & Pick<EventRecord, 'id'>): EventRecord {
  return {
    event_date: '2025-01-01',
    event_time: null,
    village_name: 'Sampla',
    person_incharge: 'Amit',
    phone_numbers: ['9876543210'],
    event_information: 'Info',
    additional_details: null,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    ...partial,
  }
}

describe('PDF dataset', () => {
  it('deduplicates events by UUID', () => {
    const unique = preparePdfDataset([event({ id: 'a' }), event({ id: 'a' }), event({ id: 'b' })])
    expect(unique.map((item) => item.id)).toEqual(['a', 'b'])
  })

  it('keeps sequential serial numbers after deduplication', () => {
    const unique = preparePdfDataset([event({ id: 'a' }), event({ id: 'a' }), event({ id: 'b' }), event({ id: 'c' })])
    expect(serialNumbers(unique.length)).toEqual([1, 2, 3])
  })

  it('uses village name as the village-wise title', () => {
    expect(pdfTitle({ mode: 'village', orientation: 'portrait', villages: ['सांपला'] })).toBe('सांपला')
    expect(pdfTitle({ mode: 'all', orientation: 'landscape' })).toBe('Event Catalog')
    expect(pdfTitle({ mode: 'filtered', orientation: 'portrait' })).toBe('Event Catalog')
  })

  it('uses exactly seven PDF columns in the required order', () => {
    expect(pdfHeaders).toEqual([
      'Sr. No.',
      'Village Name',
      'Person Incharge',
      'Phone Number',
      'Event Info',
      'Additional Details',
      'Date',
    ])
  })
})
