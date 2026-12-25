/**
 * The blog as an RSS feed: public/rss.xml.
 *
 * Usage: `bun scripts/rss/generate.ts` (also part of `bun run build`), after
 * scripts/portfolio/snapshot.ts, which saves the posts.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { SITE_URL } from '../../src/site'
import type { Post } from '../../src/types/post'

const posts: Post[] = JSON.parse(
  await readFile(new URL('../../src/generated/posts.json', import.meta.url), 'utf8'),
)

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' }
const escape = (text: string) => text.replace(/[&<>]/g, (char) => ENTITIES[char]!)

/** Posts carry a day without a time: the start of that day in Indonesia. */
const pubDate = (day: string) => new Date(`${day}T00:00:00+07:00`).toUTCString()

const items = posts.map(
  (post) => `    <item>
      <title>${escape(post.title)}</title>
      <link>${SITE_URL}/blogs/${post.slug}</link>
      <guid>${SITE_URL}/blogs/${post.slug}</guid>
      <pubDate>${pubDate(post.date)}</pubDate>
      <description>${escape(post.excerpt)}</description>
${post.tags.map((tag) => `      <category>${escape(tag)}</category>\n`).join('')}    </item>`,
)

await writeFile(
  new URL('../../public/rss.xml', import.meta.url),
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog Abu Amar</title>
    <link>${SITE_URL}/blogs</link>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
    <description>Berita teknologi, tips, dan catatan dari hal yang saya bangun.</description>
    <language>id</language>
${items.join('\n')}
  </channel>
</rss>
`,
)
console.log(`RSS: ${posts.length} posts`)
