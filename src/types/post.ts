export interface PostInput {
  slug: string
  title: string
  excerpt: string
  /** Markdown. */
  body: string
  tags: string[]
  /** YYYY-MM-DD. A published post with a future date appears on that day. */
  date: string
  published: boolean
}

export interface Post extends PostInput {
  id: string
}

/** What a list shows. */
export type PostSummary = Pick<Post, 'slug' | 'title' | 'excerpt' | 'tags' | 'date'>
