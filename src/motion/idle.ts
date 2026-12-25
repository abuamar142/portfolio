/**
 * Resolves once the page has loaded and the browser has time to spare. The
 * animation libraries wait for this, so they never compete with the content.
 * Never resolves while prerendering.
 */
export function whenIdle(): Promise<void> {
  if (typeof window === 'undefined') return new Promise(() => {})
  return new Promise((resolve) => {
    const wait = () => {
      // Safari has no requestIdleCallback.
      if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(() => resolve(), { timeout: 2000 })
      } else {
        setTimeout(resolve, 200)
      }
    }
    if (document.readyState === 'complete') wait()
    else window.addEventListener('load', wait, { once: true })
  })
}
