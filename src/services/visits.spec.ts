import { describe, expect, it } from 'vitest'
import { visitSource } from '@/services/visits'

describe('visitSource', () => {
  it('names the linking site, without the page the visitor was on', () => {
    expect(visitSource('https://www.linkedin.com/in/someone?x=1')).toBe('www.linkedin.com')
  })

  it('is empty for direct and internal visits', () => {
    expect(visitSource('')).toBe('')
    expect(visitSource(`${location.origin}/blogs`)).toBe('')
  })
})
