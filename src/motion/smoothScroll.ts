import type Lenis from 'lenis'
import { whenIdle } from './idle'

/**
 * Lenis glides wheel scrolling. Mouse and trackpad only: touch screens already
 * scroll with momentum, and `prefers-reduced-motion` opts out. Without it every
 * function here falls back to native scrolling.
 */
const SUPPORTED = '(pointer: fine) and (prefers-reduced-motion: no-preference)'

let lenis: Lenis | null = null
let locked = false

export async function startSmoothScroll() {
  const media = window.matchMedia(SUPPORTED)

  const sync = async () => {
    if (!media.matches) {
      lenis?.destroy()
      lenis = null
      return
    }
    // Dynamic on purpose: touch devices never download it.
    const { default: LenisScroll } = await import('lenis')
    if (lenis || !media.matches) return
    // Nested scrollers (code blocks, dropdowns, textareas) keep their own wheel.
    lenis = new LenisScroll({ autoRaf: true, allowNestedScroll: true })
    if (locked) lenis.stop()
  }

  await whenIdle()
  media.addEventListener('change', sync)
  await sync()
}

/** Glide to an element or a page offset, `clearance` px below the viewport top. */
export function glideTo(target: HTMLElement | number, clearance = 0) {
  const top =
    typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY
  if (!lenis) {
    window.scrollTo({ top: top - clearance })
    return
  }
  // The page may have grown since Lenis last measured it.
  lenis.resize()
  lenis.scrollTo(top - clearance, { duration: 1.2 })
}

/** Go to an offset at once, cancelling a glide that is still running. */
export function jumpTo(top: number) {
  if (!lenis) {
    window.scrollTo({ top, behavior: 'instant' })
    return
  }
  lenis.resize()
  lenis.scrollTo(top, { immediate: true, force: true })
}

/** An open dialog sets `overflow: hidden`, which does not stop Lenis. */
export function lockSmoothScroll(lock: boolean) {
  locked = lock
  if (lock) lenis?.stop()
  else lenis?.start()
}
