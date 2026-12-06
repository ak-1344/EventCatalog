import { format } from 'date-fns'
import { enIN, hi } from 'date-fns/locale'
import type { Language } from '@/lib/i18n'

export function formatEventDate(value: string | Date, language: Language, pattern = 'd MMM yyyy') {
  const date =
    typeof value === 'string' && !value.includes('T') ? new Date(`${value}T00:00:00`) : new Date(value)
  if (Number.isNaN(date.getTime())) return typeof value === 'string' ? value : ''
  return format(date, pattern, { locale: language === 'hi' ? hi : enIN })
}

export function formatEventDateTime(
  date: string,
  time: string | null | undefined,
  language: Language = 'en',
) {
  const formattedDate = formatEventDate(date, language, 'd MMM yyyy')
  const clock = time?.trim()
  return clock ? `${formattedDate} ${clock.slice(0, 5)}` : formattedDate
}
