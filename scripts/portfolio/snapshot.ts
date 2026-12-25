/**
 * Save the portfolio data the pages are prerendered with.
 *
 * Usage: `bun scripts/portfolio/snapshot.ts` (also part of `bun run build`).
 * Writes src/generated/portfolio.json, which usePortfolio starts from; the
 * browser then refreshes it from the API.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fetchPortfolio } from './fetch'

const OUT = new URL('../../src/generated/portfolio.json', import.meta.url)

const portfolio = await fetchPortfolio()

await mkdir(new URL('.', OUT), { recursive: true })
await writeFile(OUT, JSON.stringify(portfolio))
console.log(
  `Portfolio snapshot: ${portfolio.projects.length} projects | ` +
    `${portfolio.experiences.length} exp | ${portfolio.achievements.length} ach`,
)
