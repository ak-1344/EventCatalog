import { describe, expect, it } from 'vitest'
import { renderCatalogPdf } from '@/lib/pdf/render'
import type { EventRecord } from '@/lib/events/types'

const event: EventRecord = {
  id: 'event-1',
  event_date: '2026-12-03',
  event_time: '10:30:00',
  village_name: 'सरफाबाद',
  person_incharge: 'जोगिंदर',
  phone_numbers: ['9466630706', '9518238030'],
  event_information: 'Chote bhai ka Function',
  additional_details: 'Sab log aaye the',
  created_at: '2026-12-03T00:00:00.000Z',
  updated_at: '2026-12-03T00:00:00.000Z',
}

describe('server PDF renderer', () => {
  it('creates a downloadable PDF without Chromium', async () => {
    const pdf = await renderCatalogPdf([event], { mode: 'all', orientation: 'landscape' })
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
    expect(pdf.length).toBeGreaterThan(1_000)
  })
})
