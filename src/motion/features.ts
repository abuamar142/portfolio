import { ref } from 'vue'
import type * as MotionLibrary from './domMax'
import { whenIdle } from './idle'

/**
 * Motion for Vue renders its elements from a small runtime; the features that
 * move them load here, after the page. Until then (or if the chunk fails) the
 * elements are plain HTML, so gate every hidden `initial` state on this: nothing
 * would animate it back to visible.
 */
export const motionReady = ref(false)

let library: typeof MotionLibrary | null = null

export async function loadMotionFeatures() {
  await whenIdle()
  // Dynamic on purpose: its own chunk, out of the initial bundle.
  library = await import('./domMax')
  motionReady.value = true
  return library.domMax
}

/** Animate an element between two heights after its content has changed. */
export async function animateHeight(el: HTMLElement, from: number, to: number) {
  if (!library || from === to) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  el.style.overflow = 'hidden'
  await library.animate(
    el,
    { height: [`${from}px`, `${to}px`] },
    { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  )
  el.style.removeProperty('height')
  el.style.removeProperty('overflow')
}
