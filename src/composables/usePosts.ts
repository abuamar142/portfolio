import { ref, shallowRef } from 'vue'
import { fetchPosts } from '@/services/post'
import type { Post } from '@/types/post'

/**
 * Shared list that starts from what the pages were prerendered with and is then
 * refreshed from the API. scripts/portfolio/snapshot.ts writes the snapshots;
 * the globs match nothing on a fresh checkout.
 */
export function postList(snapshots: Record<string, Post[]>, fetchList: () => Promise<Post[]>) {
  const posts = shallowRef<Post[] | null>(Object.values(snapshots)[0] ?? null)
  /** Of the request that refreshes the posts; the last known ones stay visible. */
  const status = ref<'loading' | 'ready' | 'failed'>('loading')

  async function refresh(): Promise<void> {
    status.value = 'loading'
    try {
      posts.value = await fetchList()
      status.value = 'ready'
    } catch {
      status.value = 'failed'
    }
  }

  return () => {
    if (!import.meta.env.SSR) void refresh()
    return { posts, status, refresh }
  }
}

/** Published posts, newest first: at once from the build, then from the API. */
export const usePosts = postList(
  import.meta.glob<Post[]>('../generated/posts.json', { eager: true, import: 'default' }),
  fetchPosts,
)
