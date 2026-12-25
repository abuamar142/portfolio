import type { Post } from '@/types/post'

/** Posts that share the most tags with `post`; the order of `posts` breaks ties. */
export function relatedPosts(post: Post, posts: Post[], max: number): Post[] {
  const shared = (other: Post) => other.tags.filter((tag) => post.tags.includes(tag)).length
  return posts
    .filter((other) => other.slug !== post.slug)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, max)
}
