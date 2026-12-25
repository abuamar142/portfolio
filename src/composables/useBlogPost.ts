import { computed, type Ref } from 'vue'
import { loadPost } from '../../scripts/blog/content'
import { addHeadingAnchors } from '@/lib/toc'

/** A blog post from `content/blog/`, bundled, so the first render already has it. */
export function useBlogPost(slug: Ref<string>) {
  const post = computed(() => loadPost(slug.value))
  const anchored = computed(() => addHeadingAnchors(post.value?.contentHtml ?? ''))

  return {
    post,
    contentHtml: computed(() => anchored.value.html),
    toc: computed(() => anchored.value.toc),
  }
}
