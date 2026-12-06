import { describe, expect, it } from 'vitest'
import { normalizeVillageName } from '@/lib/events/village'

function matchesSearch(
  event: {
    village_name: string
    person_incharge: string
    phone_numbers: string[]
    event_information: string
    additional_details: string
    event_date: string
  },
  query: string,
) {
  const haystack = [
    event.village_name,
    event.person_incharge,
    ...event.phone_numbers,
    event.event_information,
    event.additional_details,
    event.event_date,
  ]
    .join(' ')
    .toLocaleLowerCase()
  return haystack.includes(query.toLocaleLowerCase())
}

describe('search and filter combinations', () => {
  const events = [
    {
      id: '1',
      village_name: 'सांपला',
      person_incharge: 'राजेश कुमार',
      phone_numbers: ['9876543210'],
      event_information: 'Health camp',
      additional_details: '',
      event_date: '2025-11-14',
    },
    {
      id: '2',
      village_name: 'Sampla',
      person_incharge: 'Anita',
      phone_numbers: ['9812345678'],
      event_information: 'Sports meet',
      additional_details: 'school ground',
      event_date: '2025-10-02',
    },
    {
      id: '3',
      village_name: 'Kheri Sadh',
      person_incharge: 'Sunita',
      phone_numbers: ['9896001122'],
      event_information: 'Tree plantation',
      additional_details: '',
      event_date: '2025-09-18',
    },
  ]

  it('matches partial Hindi person names', () => {
    expect(events.filter((event) => matchesSearch(event, 'राज')).map((event) => event.id)).toEqual(['1'])
  })

  it('matches partial Hindi village names', () => {
    expect(events.filter((event) => matchesSearch(event, 'सांप')).map((event) => event.id)).toEqual(['1'])
  })

  it('matches partial phone numbers', () => {
    expect(events.filter((event) => matchesSearch(event, '98765')).map((event) => event.id)).toEqual(['1'])
  })

  it('combines village and date-range filters', () => {
    const filtered = events.filter(
      (event) =>
        normalizeVillageName(event.village_name) === normalizeVillageName('Sampla') &&
        event.event_date >= '2025-10-01' &&
        event.event_date <= '2025-12-31',
    )
    // The catalog deliberately does not transliterate village names, so the
    // English "Sampla" filter matches only the English record.
    expect(filtered.map((event) => event.id).sort()).toEqual(['2'])
  })

  it('sorts by village name and date', () => {
    const byName = [...events].sort((a, b) => a.village_name.localeCompare(b.village_name, 'en'))
    expect(byName[0].village_name).toBe('Kheri Sadh')
    const byDateDesc = [...events].sort((a, b) => b.event_date.localeCompare(a.event_date))
    expect(byDateDesc[0].event_date).toBe('2025-11-14')
  })
})
