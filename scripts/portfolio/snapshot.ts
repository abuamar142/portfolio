/**
 * Save the portfolio data and blog posts the pages are prerendered with.
 *
 * Usage: `bun scripts/portfolio/snapshot.ts` (also part of `bun run build`).
 * Writes src/generated/portfolio.json, posts.json and news.json, which
 * usePortfolio, usePosts and useNews start from; the browser then refreshes them
 * from the API. The
 * landing page shows latest-posts.json, which has no article text.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fetchPortfolio, fetchPosts } from './fetch'

const OUT = new URL('../../src/generated/', import.meta.url)

const LATEST = 3

const [portfolio, posts, news] = await Promise.all([
  fetchPortfolio(),
  fetchPosts('posts'),
  fetchPosts('news'),
])

await mkdir(OUT, { recursive: true })
await writeFile(new URL('portfolio.json', OUT), JSON.stringify(portfolio))
await writeFile(new URL('posts.json', OUT), JSON.stringify(posts))
await writeFile(new URL('news.json', OUT), JSON.stringify(news))
await writeFile(
  new URL('latest-posts.json', OUT),
  JSON.stringify(
    posts
      .slice(0, LATEST)
      .map(({ slug, title, excerpt, tags, date, en }) => ({
        ...{ slug, title, excerpt, tags, date },
        en: en?.title ? { title: en.title, excerpt: en.excerpt } : {},
      })),
  ),
)
console.log(
  `Portfolio snapshot: ${portfolio.projects.length} projects | ` +
    `${portfolio.experiences.length} exp | ${portfolio.achievements.length} ach | ` +
    `${posts.length} posts | ${news.length} news`,
)
