import { nextTick, ref, watch, type Ref } from 'vue'
import { useRoute, useRouter, type LocationQuery } from 'vue-router'

/**
 * Bind a ref to one query-string parameter, so list state (search, filters,
 * pagination) is shareable and survives a reload.
 *
 * Writes use router.replace: typing in a search box must not flood history.
 * The default value drops its key, so URLs stay clean.
 */

/**
 * The query of a write that is still navigating. Two refs can change in the
 * same tick (a search resets the page), and `route.query` is stale until the
 * first navigation lands, so the second write builds on this instead.
 */
let pending: LocationQuery | null = null

export function useQueryStringRef<T extends string>(key: string, defaultValue: T): Ref<T> {
  return makeQueryRef(key, defaultValue, (raw) => raw as T)
}

/** Positive integer (pagination); anything else falls back to the default. */
export function useQueryNumberRef(key: string, defaultValue: number): Ref<number> {
  return makeQueryRef(key, defaultValue, (raw) => {
    const parsed = Number.parseInt(raw, 10)
    return parsed > 0 ? parsed : defaultValue
  })
}

function makeQueryRef<V extends string | number>(
  key: string,
  defaultValue: V,
  parse: (raw: string) => V,
): Ref<V> {
  const route = useRoute()
  const router = useRouter()

  const readFromRoute = (): V => {
    const raw = route.query[key]
    return typeof raw === 'string' ? parse(raw) : defaultValue
  }

  const model = ref(readFromRoute()) as Ref<V>
  let adopting = false

  watch(model, (value) => {
    if (adopting) return
    const query = { ...(pending ?? route.query) }
    if (value === defaultValue) delete query[key]
    else query[key] = String(value)
    pending = query
    void router.replace({ query }).finally(() => {
      if (pending === query) pending = null
    })
  })

  // The back button, or a link to the same page with another query.
  watch(readFromRoute, (next) => {
    if (next === model.value) return
    adopting = true
    model.value = next
    void nextTick(() => {
      adopting = false
    })
  })

  return model
}
