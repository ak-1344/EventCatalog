import { describe, expect, it } from 'vitest'
import { formatPhoneInput, parsePhoneNumbers } from '@/lib/events/phones'

describe('parsePhoneNumbers', () => {
  it('parses comma-separated valid numbers', () => {
    const result = parsePhoneNumbers('9876543210, 9876501234, 9812345678')
    expect(result).toEqual({ ok: true, phones: ['9876543210', '9876501234', '9812345678'] })
  })

  it('rejects empty input', () => {
    expect(parsePhoneNumbers('')).toEqual({ ok: false, error: 'empty' })
    expect(parsePhoneNumbers('   ')).toEqual({ ok: false, error: 'empty' })
  })

  it('rejects empty entries between commas', () => {
    expect(parsePhoneNumbers('9876543210,,9876501234')).toEqual({ ok: false, error: 'blank' })
    expect(parsePhoneNumbers('9876543210, ,9876501234')).toEqual({ ok: false, error: 'blank' })
  })

  it('rejects invalid numbers', () => {
    expect(parsePhoneNumbers('12345')).toEqual({ ok: false, error: 'invalid' })
    expect(parsePhoneNumbers('9876543210, abcdefghij')).toEqual({ ok: false, error: 'invalid' })
  })

  it('accepts +91 prefixes and normalizes them', () => {
    const result = parsePhoneNumbers('+91 9876543210, 919876501234')
    expect(result).toEqual({ ok: true, phones: ['9876543210', '9876501234'] })
  })

  it('formats arrays back to comma-separated input', () => {
    expect(formatPhoneInput(['9876543210', '9876501234'])).toBe('9876543210, 9876501234')
  })
})
