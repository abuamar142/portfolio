import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseFrontmatter, type BlogFrontmatter } from './frontmatter'

const BLOG_DIR = join(process.cwd(), 'content', 'blog')

/**
 * Frontmatter of every post, for code that runs outside Vite: vite.config.ts and
 * the share images. ./content.ts needs `import.meta.glob`.
 */
export function readPosts(): BlogFrontmatter[] {
  return readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => parseFrontmatter(readFileSync(join(BLOG_DIR, file), 'utf8'), file).meta)
}
