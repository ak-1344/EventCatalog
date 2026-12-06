import { describe, expect, it } from 'vitest'
import { displayVillageName, normalizeVillageName, villagesMatch } from '@/lib/events/village'

describe('village normalization', () => {
  it('trims and collapses whitespace', () => {
    expect(normalizeVillageName('  Sampla   Kalan  ')).toBe('sampla kalan')
    expect(displayVillageName('  Sampla   Kalan  ')).toBe('Sampla Kalan')
  })

  it('matches English names case-insensitively', () => {
    expect(villagesMatch('Sampla', 'sampla')).toBe(true)
    expect(villagesMatch('SAMPLA', ' sampla ')).toBe(true)
  })

  it('normalizes Hindi unicode without changing distinct names', () => {
    expect(villagesMatch('सांपला', 'सांपला')).toBe(true)
    expect(villagesMatch('सांपला', 'खेड़ी साध')).toBe(false)
  })

  it('does not fuzzy-merge different villages', () => {
    expect(villagesMatch('Sampla', 'Garhi Sampla')).toBe(false)
  })
})
