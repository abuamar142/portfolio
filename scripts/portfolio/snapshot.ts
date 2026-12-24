/**
 * Save the portfolio data the pages are prerendered with.
 *
 * Usage: `bun scripts/portfolio/snapshot.ts` (also part of `bun run build`).
 * Writes src/generated/portfolio.json, which usePortfolio starts from; the
 * browser then refreshes it from the API. Backend unreachable or invalid shape
 * = hard fail, so a deploy never replaces a complete page with an empty one.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { parseAchievements, parseProfile } from '../../src/lib/portfolioPayload'
import type { Portfolio } from '../../src/types/portfolio'

const API_URL = (process.env.VITE_PORTFOLIO_API_URL || 'https://portfolio.abuamar.online').replace(
  /\/$/,
  '',
)
const OUT = new URL('../../src/generated/portfolio.json', import.meta.url)

async function get(path: string): Promise<unknown> {
  const url = `${API_URL}/api/v1/${path}`
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error(`Portfolio snapshot failed: HTTP ${res.status} from ${url}`)
  return res.json()
}

const [profile, achievements] = await Promise.all([get('profile'), get('achievements')])
const portfolio: Portfolio = {
  ...parseProfile(profile),
  achievements: parseAchievements(achievements),
}

await mkdir(new URL('.', OUT), { recursive: true })
await writeFile(OUT, JSON.stringify(portfolio))
console.log(
  `Portfolio snapshot: ${portfolio.projects.length} projects | ` +
    `${portfolio.experiences.length} exp | ${portfolio.achievements.length} ach`,
)
