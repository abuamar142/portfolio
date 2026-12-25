import { describe, expect, it } from 'vitest'
import type { Portfolio } from '@/types/portfolio'
import { personSchema } from './personSchema'

const portfolio = (durations: string[]) =>
  ({
    personalInfo: { fullname: 'Budi Santoso, S.Kom', nickname: 'Budi', github: 'https://github.com/budi' },
    experiences: durations.map((duration, i) => ({ company: `Company ${i}`, duration })),
    education: [],
    skills: [{ name: 'Flutter' }],
  }) as unknown as Portfolio

describe('personSchema', () => {
  it('names the job that is still going on, not a past one', () => {
    const { worksFor } = personSchema(portfolio(['01/2025 - 02/2025', '03/2025 - Present']))
    expect(worksFor).toEqual({ '@type': 'Organization', name: 'Company 1' })
  })

  it('leaves out an employer and profiles that do not exist', () => {
    const schema = personSchema(portfolio(['01/2025 - 02/2025']))
    expect(schema).not.toHaveProperty('worksFor')
    expect(schema.sameAs).toEqual(['https://github.com/budi'])
    expect(schema.name).toBe('Budi Santoso')
  })
})
