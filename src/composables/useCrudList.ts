import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { useQueryNumberRef, useQueryStringRef } from '@/composables/useQueryRef'

const DEBOUNCE_MS = 300

/**
 * Search, tag, page and loading state shared by the quotes, links and snippets
 * lists. The query lives in the URL, so a filtered list can be linked.
 */
export function useCrudList<T>(options: {
  fetch: (params: {
    search?: string
    tag?: string
    page: number
    limit: number
  }) => Promise<{ items: T[]; total: number }>
  /** Page size. */
  limit: number
}) {
  const items = ref([]) as Ref<T[]>
  const loading = ref(true)
  const error = ref(false)
  const total = ref(0)

  const search = useQueryStringRef<string>('q', '')
  const selectedTag = useQueryStringRef<string>('tag', '')
  const page = useQueryNumberRef('page', 1)

  const totalPages = computed(() => Math.ceil(total.value / options.limit))

  let latestRequest = 0
  let requestedQuery = ''
  const currentQuery = () => JSON.stringify([search.value, selectedTag.value, page.value])

  async function fetchItems(): Promise<void> {
    const request = ++latestRequest
    requestedQuery = currentQuery()
    loading.value = true
    error.value = false
    try {
      const result = await options.fetch({
        search: search.value || undefined,
        tag: selectedTag.value || undefined,
        page: page.value,
        limit: options.limit,
      })
      // A slow answer to an older query must not replace the newer one.
      if (request !== latestRequest) return
      total.value = result.total
      // The only item of the last page was deleted, or the URL points past the end.
      if (totalPages.value > 0 && page.value > totalPages.value) {
        page.value = totalPages.value
        return fetchItems()
      }
      items.value = result.items
    } catch (e: unknown) {
      if (request !== latestRequest) return
      console.error('[crud-list] fetch failed', e)
      error.value = true
    } finally {
      if (request === latestRequest) loading.value = false
    }
  }

  /** For every change of the query itself: page 3 may not exist in the new result. */
  function restart() {
    page.value = 1
    void fetchItems()
  }

  let debounceTimer: ReturnType<typeof setTimeout> | undefined
  function debouncedFetch() {
    clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      debounceTimer = undefined
      restart()
    }, DEBOUNCE_MS)
  }

  function prevPage() {
    if (page.value > 1) {
      page.value--
      void fetchItems()
    }
  }

  function nextPage() {
    if (page.value < totalPages.value) {
      page.value++
      void fetchItems()
    }
  }

  // A link to this same page (the footer's, on a filtered list) changes the
  // query without going through any of the functions above.
  watch([search, selectedTag, page], () => {
    if (debounceTimer === undefined && currentQuery() !== requestedQuery) void fetchItems()
  })

  onMounted(() => void fetchItems())
  onBeforeUnmount(() => clearTimeout(debounceTimer))

  return {
    items,
    loading,
    error,
    totalPages,
    search,
    selectedTag,
    page,
    fetchItems,
    debouncedFetch,
    restart,
    prevPage,
    nextPage,
  }
}
