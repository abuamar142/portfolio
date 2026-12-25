/**
 * Turns portfolio-service responses into the shapes the site renders. Shared by
 * the browser (services/) and the build-time snapshot (scripts/portfolio), so
 * the prerendered page and the live refresh can never disagree about the data.
 *
 * Every payload is wrapped as { success, message, data }. Anything else is a
 * broken contract and throws, not a fallback.
 */
import type { Achievement, Portfolio } from '../types/portfolio'

function unwrap(body: unknown, source: string): Record<string, unknown> {
  if (!body || typeof body !== 'object') {
    throw new Error(`Invalid response structure from ${source}`)
  }
  if ('success' in body && body.success === false) {
    const message = 'message' in body && typeof body.message === 'string' ? body.message : ''
    throw new Error(message || `${source} returned an error`)
  }
  if (!('data' in body) || !body.data || typeof body.data !== 'object') {
    throw new Error(`${source} response has no data object`)
  }
  return body.data as Record<string, unknown>
}

/**
 * The profile keeps the camelCase keys (personalInfo, githubUrl) of the CMS it
 * replaced. Achievements are not part of it; they have their own endpoint.
 */
export function parseProfile(body: unknown): Omit<Portfolio, 'achievements'> {
  const data = unwrap(body, 'the profile API') as Partial<Portfolio>

  if (!data.personalInfo?.fullname) {
    throw new Error('Personal info is missing from the profile response.')
  }

  return {
    personalInfo: data.personalInfo,
    about: data.about || '',
    experiences: Array.isArray(data.experiences) ? data.experiences : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
    skills: Array.isArray(data.skills) ? data.skills : [],
    education: Array.isArray(data.education) ? data.education : [],
  }
}

/** Envelope: { success, data: { achievements: [...], total } }. */
export function parseAchievements(body: unknown): Achievement[] {
  const { achievements } = unwrap(body, 'the achievements API')
  if (!Array.isArray(achievements)) {
    throw new Error('Expected { achievements: [...] } in Achievements API response')
  }
  return (achievements as Achievement[]).map((achievement) => ({
    ...achievement,
    certificate_number: dropNone(achievement.certificate_number),
    participant_as: dropNone(achievement.participant_as),
  }))
}

/** Imported achievements carry the literal text "None" where a field was empty. */
function dropNone(text?: string): string | undefined {
  return text?.toLowerCase() === 'none' ? undefined : text
}
