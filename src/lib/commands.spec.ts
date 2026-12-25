import { describe, expect, it } from 'vitest'
import { commandText, isCommandQuery, matchCommands } from '@/lib/commands'

describe('isCommandQuery', () => {
  it('activates only on a leading >', () => {
    expect(isCommandQuery('>')).toBe(true)
    expect(isCommandQuery('>dark')).toBe(true)
    expect(isCommandQuery('  >dark')).toBe(true)
    expect(isCommandQuery('dark')).toBe(false)
    expect(isCommandQuery('a > b')).toBe(false)
    expect(isCommandQuery('')).toBe(false)
  })
})

describe('commandText', () => {
  it('strips the marker and surrounding space', () => {
    expect(commandText('>dark')).toBe('dark')
    expect(commandText('>  dark  ')).toBe('dark')
    expect(commandText('>')).toBe('')
  })
})

describe('matchCommands', () => {
  it('lists every command for a bare >', () => {
    expect(matchCommands('').map((c) => c.id)).toEqual([
      'theme-dark',
      'theme-light',
      'theme-system',
      'lang-id',
      'lang-en',
    ])
  })

  it('matches by keyword prefix', () => {
    expect(matchCommands('da').map((c) => c.id)).toEqual(['theme-dark'])
    expect(matchCommands('li').map((c) => c.id)).toEqual(['theme-light'])
    expect(matchCommands('sys').map((c) => c.id)).toEqual(['theme-system'])
  })

  it('matches Indonesian keywords', () => {
    expect(matchCommands('gelap').map((c) => c.id)).toEqual(['theme-dark'])
    expect(matchCommands('terang').map((c) => c.id)).toEqual(['theme-light'])
    expect(matchCommands('inggris').map((c) => c.id)).toEqual(['lang-en'])
    expect(matchCommands('bahasa').map((c) => c.id)).toEqual(['lang-id'])
  })

  it('is case-insensitive', () => {
    expect(matchCommands('DARK').map((c) => c.id)).toEqual(['theme-dark'])
  })

  it('does not match mid-word', () => {
    // "ark" appears inside "dark" but is not a prefix of any keyword.
    expect(matchCommands('ark')).toEqual([])
  })

  it('returns nothing for text no command starts with', () => {
    expect(matchCommands('qqq')).toEqual([])
  })
})
