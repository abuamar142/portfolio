import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const BLOG_DIR = join(process.cwd(), 'content', 'blog')

/**
 * Slug of every post, for vite.config.ts. That file runs before Vite does, so it
 * cannot import ./content.ts, which needs `import.meta.glob`.
 */
export function readPostSlugs(): string[] {
  return readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const raw = readFileSync(join(BLOG_DIR, file), 'utf8')
      const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)
      if (!match) throw new Error(`${file}: missing frontmatter block`)
      const slugLine = /^slug:\s*(.+)$/m.exec(match[1]!)
      if (!slugLine) throw new Error(`${file}: frontmatter is missing "slug"`)
      return slugLine[1]!.trim().replace(/^["']|["']$/g, '')
    })
}
