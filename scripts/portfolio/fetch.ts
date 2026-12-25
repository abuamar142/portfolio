/**
 * Portfolio data for the build scripts, from portfolio-service. Backend
 * unreachable or invalid shape = throw: a build must fail rather than ship a
 * page or a CV made from half the data.
 */
import { parseAchievements, parseProfile } from '../../src/lib/portfolioPayload'
import type { Portfolio } from '../../src/types/portfolio'

const API_URL = (process.env.VITE_PORTFOLIO_API_URL || 'https://portfolio.abuamar.online').replace(
  /\/$/,
  '',
)

async function get(path: string): Promise<unknown> {
  const url = `${API_URL}/api/v1/${path}`
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Portfolio data: HTTP ${res.status} from ${url}`)
  return res.json()
}

export async function fetchPortfolio(): Promise<Portfolio> {
  const [profile, achievements] = await Promise.all([get('profile'), get('achievements')])
  return { ...parseProfile(profile), achievements: parseAchievements(achievements) }
}
