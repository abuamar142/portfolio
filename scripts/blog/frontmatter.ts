export interface BlogFrontmatter {
  slug: string
  title: string
  date: string
  excerpt: string
  tags: string[]
}

/** Five known keys, parsed by hand: `key: value`, lists as `[a, b]`, strings may be quoted. */
export function parseFrontmatter(raw: string, file: string): { meta: BlogFrontmatter; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!match) throw new Error(`${file}: missing frontmatter block`)

  const meta: Record<string, string> = {}
  for (const line of match[1]!.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    const at = line.indexOf(':')
    if (at === -1) continue
    const key = line.slice(0, at).trim()
    let value = line.slice(at + 1).trim()
    // Strip a matching pair of quotes; keep inner escapes literal.
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1).replace(/\\"/g, '"')
    }
    meta[key] = value
  }
  if (!meta.slug) throw new Error(`${file}: frontmatter is missing "slug"`)
  if (!meta.title) throw new Error(`${file}: frontmatter is missing "title"`)

  const tags = (meta.tags ?? '')
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  return {
    meta: {
      slug: meta.slug,
      title: meta.title,
      date: meta.date ?? '',
      excerpt: meta.excerpt ?? '',
      tags,
    },
    body: raw.slice(match[0].length),
  }
}
