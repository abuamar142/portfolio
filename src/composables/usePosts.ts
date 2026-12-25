import { ref, shallowRef } from 'vue'
import { fetchPosts } from '@/services/post'
import type { Post } from '@/types/post'

/**
 * The posts the pages were prerendered with, written by
 * scripts/portfolio/snapshot.ts. The glob matches nothing on a fresh checkout.
 */
const [snapshot = null] = Object.values(
  import.meta.glob<Post[]>('../generated/posts.json', { eager: true, import: 'default' }),
)

const posts = shallowRef<Post[] | null>(snapshot)
/** Of the request that refreshes the posts; the last known ones stay visible. */
const status = ref<'loading' | 'ready' | 'failed'>('loading')

async function refresh(): Promise<void> {
  status.value = 'loading'
  try {
    posts.value = await fetchPosts()
    status.value = 'ready'
  } catch {
    status.value = 'failed'
  }
}

/** Published posts, newest first: at once from the build, then from the API. */
export function usePosts() {
  if (!import.meta.env.SSR) void refresh()
  return { posts, status, refresh }
}
