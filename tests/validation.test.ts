import { describe, expect, it } from 'vitest'
import { eventFormSchema, toEventInput } from '@/lib/events/validation'

describe('event validation', () => {
  const valid = {
    event_date: '2025-11-14',
    event_time: '10:30',
    village_name: 'सांपला',
    person_incharge: 'राजेश कुमार',
    phone_input: '9876543210, 9876501234',
    event_information: 'Annual health camp',
    additional_details: '',
  }

  it('accepts a complete valid event', () => {
    const parsed = eventFormSchema.safeParse(valid)
    expect(parsed.success).toBe(true)
  })

  it('requires date, village, person, phones and information', () => {
    const parsed = eventFormSchema.safeParse({
      ...valid,
      event_date: '',
      village_name: '',
      person_incharge: '',
      phone_input: '',
      event_information: '',
    })
    expect(parsed.success).toBe(false)
  })

  it('allows optional time and additional details', () => {
    const parsed = eventFormSchema.safeParse({ ...valid, event_time: '', additional_details: '' })
    expect(parsed.success).toBe(true)
  })

  it('converts form values into database input', () => {
    const input = toEventInput(valid)
    expect(input.village_name).toBe('सांपला')
    expect(input.phone_numbers).toEqual(['9876543210', '9876501234'])
    expect(input.event_time).toBe('10:30')
    expect(input.additional_details).toBeNull()
  })
})
