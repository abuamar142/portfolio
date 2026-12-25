/**
 * Save the portfolio data and blog posts the pages are prerendered with.
 *
 * Usage: `bun scripts/portfolio/snapshot.ts` (also part of `bun run build`).
 * Writes src/generated/portfolio.json and posts.json, which usePortfolio and
 * usePosts start from; the browser then refreshes them from the API.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fetchPortfolio, fetchPosts } from './fetch'

const OUT = new URL('../../src/generated/', import.meta.url)

const [portfolio, posts] = await Promise.all([fetchPortfolio(), fetchPosts()])

await mkdir(OUT, { recursive: true })
await writeFile(new URL('portfolio.json', OUT), JSON.stringify(portfolio))
await writeFile(new URL('posts.json', OUT), JSON.stringify(posts))
console.log(
  `Portfolio snapshot: ${portfolio.projects.length} projects | ` +
    `${portfolio.experiences.length} exp | ${portfolio.achievements.length} ach | ` +
    `${posts.length} posts`,
)
