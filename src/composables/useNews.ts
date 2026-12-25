import { postList } from '@/composables/usePosts'
import { fetchNews } from '@/services/post'
import type { Post } from '@/types/post'

/** Published news digests, newest first. */
export const useNews = postList(
  import.meta.glob<Post[]>('../generated/news.json', { eager: true, import: 'default' }),
  fetchNews,
)
