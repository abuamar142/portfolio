import { nextTick } from 'vue'
import type { Router } from 'vue-router'
import { isHome } from '@/lib/homePath'

function canTransition(): boolean {
  return (
    typeof document !== 'undefined' &&
    'startViewTransition' in document &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** Crossfade whatever `update` changes on the page. */
export function crossfade(update: () => void) {
  if (!canTransition()) {
    update()
    return
  }
  // `ready` rejects when the browser skips the animation; the update still runs.
  document.startViewTransition(update).ready.catch(() => {})
}

/**
 * Animate page changes (keyframes in main.css). Starts in `beforeResolve`, when
 * the page chunk is already loaded, and holds the snapshot of the new page back
 * until Vue has rendered it and the scroll position is set.
 */
export function installPageTransitions(router: Router) {
  let settle: (() => void) | null = null

  router.beforeResolve((to, from) => {
    const firstPage = from.matched.length === 0
    const samePage = to.path === from.path || (isHome(to.path) && isHome(from.path))
    if (firstPage || samePage || !canTransition()) return

    return new Promise<void>((proceed) => {
      const settled = new Promise<void>((resolve) => {
        settle = resolve
      })
      const root = document.documentElement
      root.classList.add('page-transition')
      const transition = document.startViewTransition(async () => {
        proceed()
        await settled
        await nextTick()
        // One macrotask: the router applies the scroll position in microtasks.
        await new Promise((resolve) => setTimeout(resolve))
      })
      transition.ready.catch(() => {})
      void transition.finished.finally(() => root.classList.remove('page-transition'))
    })
  })

  // Also runs for a navigation that failed or was replaced.
  router.afterEach(() => {
    settle?.()
    settle = null
  })
}
