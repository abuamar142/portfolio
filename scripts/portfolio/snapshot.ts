/**
 * Save the portfolio data and blog posts the pages are prerendered with.
 *
 * Usage: `bun scripts/portfolio/snapshot.ts` (also part of `bun run build`).
 * Writes src/generated/portfolio.json, posts.json and news.json, which
 * usePortfolio, usePosts and useNews start from; the browser then refreshes them
 * from the API. The
 * landing page shows latest-posts.json, which has no article text.
 *
 * news.json has the latest digests only. Each month has a file of its own, so
 * that a page never carries the whole archive, and news-months.json lists them.
 * All files stay in this one folder: the server compares src/generated/*.json to
 * decide whether the site needs a new build.
 */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { fetchPortfolio, fetchPosts } from './fetch'

const OUT = new URL('../../src/generated/', import.meta.url)

const LATEST = 3

/** The week that /news shows, and one more that tells it there is an older one. */
const LATEST_NEWS = 8

const [portfolio, posts, news] = await Promise.all([
  fetchPortfolio(),
  fetchPosts('posts'),
  fetchPosts('news'),
])

const newsMonths = Map.groupBy(news, ({ date }) => date.slice(0, 7))

await mkdir(OUT, { recursive: true })
// A month whose digests were all taken down must not keep its page.
for (const file of await readdir(OUT)) {
  const month = /^news-(\d{4}-\d{2})\.json$/.exec(file)?.[1]
  if (month && !newsMonths.has(month)) await rm(new URL(file, OUT))
}
await writeFile(new URL('portfolio.json', OUT), JSON.stringify(portfolio))
await writeFile(new URL('posts.json', OUT), JSON.stringify(posts))
await writeFile(new URL('news.json', OUT), JSON.stringify(news.slice(0, LATEST_NEWS)))
for (const [month, digests] of newsMonths) {
  await writeFile(new URL(`news-${month}.json`, OUT), JSON.stringify(digests))
}
await writeFile(
  new URL('news-months.json', OUT),
  JSON.stringify([...newsMonths].map(([month, { length }]) => ({ month, days: length }))),
)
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
