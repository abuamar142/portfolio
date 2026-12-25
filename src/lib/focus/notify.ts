/** Call from a user gesture, or the browser may refuse for good. Asks only once. */
export function requestNotifyPermission(): void {
  if (typeof Notification === 'undefined' || Notification.permission !== 'default') return
  void Notification.requestPermission().catch(() => {
    // A browser that refuses the call (insecure context, embedded frame) simply
    // leaves the in-page notice as the only announcement.
  })
}

/** Announce a finished run. With the page in front, its own notice is enough. */
export function notifyHidden(title: string, body: string): void {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  if (document.visibilityState === 'visible') return
  try {
    new Notification(title, { body, tag: 'focus-run', icon: '/og-default.png' })
  } catch {
    // Some platforms refuse construction outside a service worker.
  }
}
