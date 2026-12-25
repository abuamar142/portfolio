import type { PostSummary } from '@/types/post'

/** The English version has an address of its own, so it can be shared and found. */
export function postPath(post: Pick<PostSummary, 'slug' | 'en'>, locale: string): string {
  return `${locale === 'en' && post.en?.title ? '/en' : ''}/blogs/${post.slug}`
}
