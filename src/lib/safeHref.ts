const ALLOWED_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:']

/**
 * For every href that comes from the API: Vue binds `javascript:` URLs as they
 * are. Returns '#' when the value is missing or its scheme is not allowed.
 */
export function safeHref(value?: string | null): string {
  if (!value) return '#'
  const trimmed = value.trim()
  if (!trimmed) return '#'
  try {
    const url = new URL(trimmed)
    return ALLOWED_PROTOCOLS.includes(url.protocol) ? trimmed : '#'
  } catch {
    // Relative links ('/quotes') and bare fragments are fine; anything that
    // cannot be parsed is not a URL we want in an href.
    return trimmed.startsWith('/') || trimmed.startsWith('#') ? trimmed : '#'
  }
}
