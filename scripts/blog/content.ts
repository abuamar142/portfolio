import { marked } from 'marked'
import { parseFrontmatter } from './frontmatter'

/**
 * Blog posts are Markdown files in `content/blog/`, inlined at build time so the
 * list page can search titles and bodies without a request.
 *
 * Frontmatter is five known keys, parsed by hand: `key: value`, lists as
 * `[a, b]`, strings may be quoted.
 */

export interface BlogPost {
  slug: string
  title: string
  date: string
  excerpt: string
  tags: string[]
  /** Rendered HTML, safe to inject with v-html. */
  contentHtml: string
  /** Raw Markdown — search reads it, so a body match is findable. */
  markdown: string
  readingTime: number
}

/** Words per minute used for the reading-time estimate shown in the UI. */
const WPM = 200

const FILES = import.meta.glob('../../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function countWords(markdown: string): number {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ') // fenced code is not reading prose
    .replace(/`[^`]*`/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length
}

function toPost(raw: string, file: string): BlogPost {
  const { meta, body } = parseFrontmatter(raw, file)
  return {
    ...meta,
    markdown: body.trim(),
    contentHtml: marked.parse(body, { async: false, gfm: true, breaks: false }) as string,
    readingTime: Math.max(1, Math.ceil(countWords(body) / WPM)),
  }
}

let cache: BlogPost[] | null = null

/** Every post, newest first — the order both the list page and sitemap want. */
export function loadPosts(): BlogPost[] {
  if (cache) return cache

  const posts = Object.entries(FILES).map(([file, raw]) => toPost(raw, file))

  const seen = new Set<string>()
  for (const p of posts) {
    if (seen.has(p.slug)) throw new Error(`duplicate post slug: ${p.slug}`)
    seen.add(p.slug)
  }

  cache = posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  return cache
}

export function loadPost(slug: string): BlogPost | null {
  return loadPosts().find((p) => p.slug === slug) ?? null
}
