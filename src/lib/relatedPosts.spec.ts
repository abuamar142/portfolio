import { describe, expect, it } from 'vitest'
import type { Post } from '@/types/post'
import { relatedPosts } from './relatedPosts'

const post = (slug: string, ...tags: string[]) => ({ slug, tags }) as Post
const slugs = (posts: Post[]) => posts.map(({ slug }) => slug)

describe('relatedPosts', () => {
  const git = post('git', 'Tips', 'Git')
  const all = [post('berita', 'Berita'), post('tips', 'Tips'), git, post('env', 'Tips', 'Git')]

  it('puts the most shared tags first and leaves out the post itself', () => {
    expect(slugs(relatedPosts(git, all, 3))).toEqual(['env', 'tips', 'berita'])
  })

  it('falls back to the newest posts and keeps the list it was given', () => {
    expect(slugs(relatedPosts(post('baru'), all, 2))).toEqual(['berita', 'tips'])
    expect(slugs(all)).toEqual(['berita', 'tips', 'git', 'env'])
  })
})
