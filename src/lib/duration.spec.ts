import { describe, expect, it } from 'vitest'
import { formatDuration } from '@/lib/duration'

describe('formatDuration', () => {
  it('writes months and the open end in the language of the page', () => {
    expect(formatDuration('05/2026 - Present', 'id')).toBe('Mei 2026 – Sekarang')
    expect(formatDuration('12/2025 - Saat ini', 'en')).toBe('Dec 2025 – Present')
  })

  it('keeps a duration that only has years', () => {
    expect(formatDuration('2021 - 2025', 'id')).toBe('2021 – 2025')
  })
})
