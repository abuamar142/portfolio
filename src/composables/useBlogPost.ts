import { computed, type Ref } from 'vue'
import { usePosts } from '@/composables/usePosts'
import { readingTime, renderMarkdown } from '@/lib/markdown'
import { addHeadingAnchors } from '@/lib/toc'

export function useBlogPost(slug: Ref<string>) {
  const { posts, status, refresh } = usePosts()
  const post = computed(() => posts.value?.find((p) => p.slug === slug.value) ?? null)
  // A string of its own: a refresh that brings the same text renders nothing again.
  const body = computed(() => post.value?.body ?? '')
  const anchored = computed(() => addHeadingAnchors(renderMarkdown(body.value)))

  return {
    post,
    posts,
    status,
    refresh,
    minutes: computed(() => readingTime(body.value)),
    contentHtml: computed(() => anchored.value.html),
    toc: computed(() => anchored.value.toc),
  }
}
