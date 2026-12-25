import { describe, expect, it } from 'vitest'
import { projectShot, splitFeatured } from '@/lib/projectShots'
import type { Project } from '@/types/portfolio'

function project(title: string, fields: Partial<Project> = {}): Project {
  return { title, description: '', technologies: [], ...fields }
}

const runway = project('Runway', { githubUrl: 'https://github.com/abuamar142/herdr-runway' })
const company = project('Company site', { githubUrl: '', liveUrl: 'https://experiencehub.id/' })
const uploaded = project('Uploaded', { imageUrl: 'https://files.example/shot.png' })
const plain = project('No picture')

describe('projectShot', () => {
  it('falls back to the live URL when the API sends an empty repository', () => {
    expect(projectShot(company)?.src).toContain('experiencehub')
  })

  it('finds a project without any link by its story', () => {
    const attendance = project('Attendance', {
      githubUrl: '',
      liveUrl: '',
      storySlug: 'proyek-absensi-rfid-sso-madrasah',
    })
    expect(projectShot(attendance)?.src).toContain('absensi-rfid')
  })

  it('prefers the image set in the dashboard', () => {
    expect(projectShot({ ...runway, imageUrl: uploaded.imageUrl })).toEqual({
      src: 'https://files.example/shot.png',
    })
  })
})

describe('splitFeatured', () => {
  it('features only projects with a picture, in their own order', () => {
    const { featured, rest } = splitFeatured([uploaded, plain, company, runway], 4)
    expect(featured).toEqual([uploaded, company, runway])
    expect(rest).toEqual([plain])
  })

  it('returns what exceeds the limit to the rest', () => {
    const { featured, rest } = splitFeatured([plain, company, runway], 1)
    expect(featured).toEqual([company])
    expect(rest).toEqual([plain, runway])
  })
})
