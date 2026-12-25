import { describe, expect, it } from 'vitest'
import { loadPost, loadPosts } from '../../scripts/blog/content'

/** Runs against the real content directory, so a post with broken frontmatter fails here. */
describe('blog content loader', () => {
  it('loads every post in the directory', () => {
    const posts = loadPosts()
    expect(posts.length).toBeGreaterThan(0)
  })

  it('gives each post the fields the pages render', () => {
    for (const p of loadPosts()) {
      expect(p.slug).toBeTruthy()
      expect(p.title).toBeTruthy()
      expect(p.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(p.contentHtml.length).toBeGreaterThan(0)
      expect(p.readingTime).toBeGreaterThanOrEqual(1)
    }
  })

  it('orders posts newest first', () => {
    const dates = loadPosts().map((p) => p.date)
    const sorted = [...dates].sort((a, b) => (a < b ? 1 : -1))
    expect(dates).toEqual(sorted)
  })

  it('renders Markdown into HTML', () => {
    const post = loadPost('kenapa-ai-pakai-design-system')
    expect(post).not.toBeNull()
    expect(post!.contentHtml).toContain('<h2')
    expect(post!.contentHtml).toContain('<p>')
  })

  it('parses the tag list from frontmatter', () => {
    const post = loadPost('kenapa-ai-pakai-design-system')
    expect(post!.tags).toEqual(['Web', 'Tools', 'AI'])
  })

  it('returns null for a slug that does not exist', () => {
    expect(loadPost('slug-yang-tidak-ada')).toBeNull()
  })
})
