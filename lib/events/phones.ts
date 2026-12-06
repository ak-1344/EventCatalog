const PHONE_PATTERN = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/

export type PhoneParseResult =
  | { ok: true; phones: string[] }
  | { ok: false; error: 'empty' | 'blank' | 'invalid' }

export function normalizePhoneNumber(value: string): string {
  return value.replace(/[\s-]/g, '')
}

export function isValidPhoneNumber(value: string): boolean {
  const normalized = normalizePhoneNumber(value.trim())
  return PHONE_PATTERN.test(normalized)
}

export function parsePhoneNumbers(input: string): PhoneParseResult {
  if (input.trim() === '') return { ok: false, error: 'empty' }

  const parts = input.split(',')
  if (parts.some((part) => part.trim() === '')) {
    return { ok: false, error: 'blank' }
  }

  const phones: string[] = []
  for (const part of parts) {
    const trimmed = part.trim()
    if (!isValidPhoneNumber(trimmed)) {
      return { ok: false, error: 'invalid' }
    }
    phones.push(normalizePhoneNumber(trimmed).replace(/^\+?91/, ''))
  }

  return { ok: true, phones }
}

export function formatPhoneInput(phones: string[]): string {
  return phones.join(', ')
}
