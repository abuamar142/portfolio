import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatDateLong, formatDateShort, formatMonth } from '@/lib/formatDate'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('formatDate', () => {
  it('formats long dates per locale', () => {
    expect(formatDateLong('2026-09-25T00:00:00Z', 'id')).toMatch(/25 September 2026/)
    expect(formatDateLong('2026-09-25T00:00:00Z', 'en')).toMatch(/September 25, 2026/)
  })

  it('formats short dates per locale', () => {
    expect(formatDateShort('2026-09-25T00:00:00Z', 'id')).toMatch(/25 Sep 2026/)
    expect(formatDateShort('2026-09-25T00:00:00Z', 'en')).toMatch(/Sep 25, 2026/)
  })

  it('keeps a date without a time on its own day west of UTC', () => {
    vi.stubEnv('TZ', 'America/New_York')
    expect(formatDateShort('2026-09-25', 'id')).toBe('25 Sep 2026')
    expect(formatMonth('2026-09', 'id')).toBe('September 2026')
    // An instant does follow the viewer's zone.
    expect(formatDateShort('2026-09-25T00:00:00Z', 'id')).toBe('24 Sep 2026')
  })

  it('returns an empty string for missing values', () => {
    expect(formatDateLong(null, 'id')).toBe('')
    expect(formatDateLong(undefined, 'id')).toBe('')
    expect(formatDateShort('', 'id')).toBe('')
  })

  it('shows unparseable input verbatim instead of "Invalid Date"', () => {
    expect(formatDateLong('bukan-tanggal', 'id')).toBe('bukan-tanggal')
  })
})
