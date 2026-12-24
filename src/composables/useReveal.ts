import type { Directive } from 'vue'

/**
 * v-reveal: motivated scroll entry only (hierarchy + storytelling order).
 * Adds `.rv` (hidden) to elements that start below the viewport, and flips
 * `.is-in` once they enter it. What is already on screen stays put: it was
 * prerendered, so hiding it now would make it blink.
 * Transform + opacity only, never layout properties.
 * Stagger with an inline `--rv-i` index: `style="{ '--rv-i': i }"`.
 * No `window.addEventListener('scroll')`. Respects `prefers-reduced-motion`
 * through the CSS layer (elements resolve to visible instantly).
 */
export const vReveal: Directive<HTMLElement, void> = {
  mounted(el) {
    if (!('IntersectionObserver' in window)) return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    // Next frame, so the reads of all elements on the page come before the writes.
    requestAnimationFrame(() => el.classList.add('rv'))

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add('is-in')
            io.disconnect()
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
  },
}
