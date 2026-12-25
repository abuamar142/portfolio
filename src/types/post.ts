/** The text of the English version; all empty without one. */
export type PostText = Record<'title' | 'excerpt' | 'body', string>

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
  en?: Partial<PostText>
}

export interface Post extends PostInput {
  id: string
  /** A digest of the daily news has its place on /news instead of /blogs. */
  kind: 'article' | 'news'
}

export interface PostWithVotes extends Post {
  helpful: number
  unhelpful: number
}

/** What a list shows. */
export type PostSummary = Pick<Post, 'slug' | 'title' | 'excerpt' | 'tags' | 'date' | 'en'>
