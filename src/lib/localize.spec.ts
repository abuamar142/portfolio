import { describe, expect, it } from 'vitest'
import { localize } from '@/lib/localize'

const project = { title: 'Katalog Kain', description: 'Situs', en: { title: 'Fabric Catalogue' } }

describe('localize', () => {
  it('uses the English fields and falls back to Indonesian', () => {
    expect(localize(project, 'en')).toMatchObject({
      title: 'Fabric Catalogue',
      description: 'Situs',
    })
  })

  it('leaves Indonesian alone', () => {
    expect(localize(project, 'id').title).toBe('Katalog Kain')
  })
})
