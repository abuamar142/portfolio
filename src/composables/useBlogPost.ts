import { computed, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { localize } from '@/lib/localize'
import { usePosts } from '@/composables/usePosts'
import { readingTime, renderMarkdown } from '@/lib/markdown'
import { addHeadingAnchors } from '@/lib/toc'

export function useBlogPost(slug: Ref<string>) {
  const { posts, status, refresh } = usePosts()
  const { locale } = useI18n()
  const post = computed(() => {
    const found = posts.value?.find((p) => p.slug === slug.value)
    return found ? localize(found, locale.value) : null
  })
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
