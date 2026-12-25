import { describe, expect, it } from 'vitest'
import { parseAchievements } from '@/lib/portfolioPayload'

function parse(fields: Record<string, unknown>) {
  const [achievement] = parseAchievements({
    success: true,
    data: { achievements: [{ id: '1', title: 'Kelas', ...fields }] },
  })
  return achievement!
}

describe('parseAchievements', () => {
  it('treats the imported text "None" as an empty field', () => {
    const achievement = parse({ participant_as: 'None', certificate_number: 'None' })
    expect(achievement.participant_as).toBeUndefined()
    expect(achievement.certificate_number).toBeUndefined()
  })

  it('keeps real values', () => {
    const achievement = parse({ participant_as: 'Peserta', certificate_number: '53XEYVY4YPRN' })
    expect(achievement).toMatchObject({
      participant_as: 'Peserta',
      certificate_number: '53XEYVY4YPRN',
    })
  })
})
