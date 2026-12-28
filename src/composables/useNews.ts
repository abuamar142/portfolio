import { computed, reactive, ref, shallowReactive, shallowRef, watch, type Ref } from 'vue'
import { fetchNews } from '@/services/post'
import type { Post } from '@/types/post'

/** Days shown at first, and added by each press of "older". */
const PER_STEP = 7

/** More than a month has days. */
const WHOLE_MONTH = 31

type Status = 'loading' | 'ready' | 'failed'

// scripts/portfolio/snapshot.ts writes these; they match nothing on a fresh checkout.
const latestSnapshot = import.meta.glob<Post[]>('../generated/news.json', {
  eager: true,
  import: 'default',
})
const monthSnapshots = import.meta.glob<Post[]>('../generated/news-????-??.json', {
  import: 'default',
})

// Always holds one digest more than is shown, if there is one, which tells
// whether "older" has anything to add.
const digests = shallowRef<Post[] | null>(Object.values(latestSnapshot)[0] ?? null)
const shown = ref(PER_STEP)
const status = ref<Status>('loading')

async function refresh(): Promise<void> {
  status.value = 'loading'
  try {
    const latest = await fetchNews({ limit: PER_STEP + 1 })
    const oldest = latest.at(-1)?.date ?? ''
    // Keep what "older" has loaded, for a visitor who comes back to the page.
    digests.value = [...latest, ...(digests.value ?? []).filter(({ date }) => date < oldest)]
    status.value = 'ready'
  } catch {
    status.value = 'failed'
  }
}

/** Rejects when the older digests cannot be loaded. */
async function showOlder(): Promise<void> {
  const loaded = digests.value ?? []
  const wanted = shown.value + PER_STEP
  if (loaded.length <= wanted) {
    const older = await fetchNews({
      before: loaded.at(-1)?.date,
      limit: wanted + 1 - loaded.length,
    })
    digests.value = [...loaded, ...older]
  }
  shown.value = wanted
}

/** The latest daily digests, newest first: at once from the build, then from the API. */
export function useNews() {
  if (!import.meta.env.SSR) void refresh()
  return {
    digests: computed(() => digests.value?.slice(0, shown.value) ?? null),
    hasOlder: computed(() => (digests.value?.length ?? 0) > shown.value),
    status,
    refresh,
    showOlder,
  }
}

// By month and not just the current one: the build renders all of them at once.
const months = shallowReactive(new Map<string, Post[]>())

/** Loads what the page of a month (YYYY-MM) was prerendered with. */
export async function preloadNewsMonth(month: string): Promise<void> {
  if (months.has(month)) return
  // The file is gone when the site was deployed after the visitor opened it.
  const snapshot = await monthSnapshots[`../generated/news-${month}.json`]?.().catch(() => null)
  if (snapshot) months.set(month, snapshot)
}

async function fetchMonth(month: string): Promise<Post[]> {
  const [year, number] = month.split('-').map(Number) as [number, number]
  const before = new Date(Date.UTC(year, number)).toISOString().slice(0, 10)
  const latest = await fetchNews({ before, limit: WHOLE_MONTH })
  return latest.filter(({ date }) => date.startsWith(month))
}

/** Every digest of a month (YYYY-MM), newest first. */
export function useNewsMonth(month: Ref<string>) {
  const states = reactive(new Map<string, Status>())

  async function refreshMonth(): Promise<void> {
    const wanted = month.value
    states.set(wanted, 'loading')
    try {
      months.set(wanted, await fetchMonth(wanted))
      states.set(wanted, 'ready')
    } catch {
      states.set(wanted, 'failed')
    }
  }

  if (!import.meta.env.SSR) watch(month, refreshMonth, { immediate: true })

  return {
    digests: computed(() => months.get(month.value) ?? null),
    status: computed(() => states.get(month.value) ?? 'loading'),
    refresh: refreshMonth,
  }
}
