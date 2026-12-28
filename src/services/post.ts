import client from '@/services/client'
import type { Post, PostInput, PostWithVotes } from '@/types/post'

/** Every published post with its Markdown, newest first. */
export async function fetchPosts(): Promise<Post[]> {
  const { data } = await client.get('/posts')
  return data.data
}

/** The daily news digests, newest first; `before` is a day, YYYY-MM-DD. */
export async function fetchNews(params: { before?: string; limit: number }): Promise<Post[]> {
  const { data } = await client.get('/news', { params })
  return data.data
}

/** Posts and digests with drafts and scheduled ones; only for the owner. */
export async function fetchAllPosts(): Promise<PostWithVotes[]> {
  const { data } = await client.get('/posts/all')
  return data.data
}

export async function createPost(post: PostInput): Promise<void> {
  await client.post('/posts', post)
}

export async function updatePost(id: string, post: PostInput): Promise<void> {
  await client.put(`/posts/${id}`, post)
}

export async function deletePost(id: string): Promise<void> {
  await client.delete(`/posts/${id}`)
}

/** Counts once per visitor and day; the service stores totals only. */
export async function votePost(slug: string, helpful: boolean): Promise<void> {
  await client.post(`/posts/${slug}/votes`, { helpful })
}

/** Stores the image and returns its public URL. */
export async function uploadPostImage(image: Blob): Promise<string> {
  const { data } = await client.post('/posts/images', image, {
    headers: { 'Content-Type': image.type },
    timeout: 60_000,
  })
  return data.data.url
}
