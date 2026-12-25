interface Segment {
  type: 'text' | 'link'
  value: string
}

/** Needs a scheme: in prose, too many things ("Streak 2.1.0") look like a hostname. */
const URL_PATTERN = /https?:\/\/[^\s<>"']+/g

/**
 * Trailing punctuation belongs to the sentence. A closing bracket only does
 * when the URL has no matching opening one, so `/foo_(bar)` survives.
 */
function trimTrailingPunctuation(url: string): string {
  let end = url.length
  while (end > 0) {
    const char = url[end - 1]
    if (char === '.' || char === ',' || char === ';' || char === ':') {
      end--
      continue
    }
    if (char === ')') {
      const open = (url.match(/\(/g) || []).length
      const close = (url.match(/\)/g) || []).length
      if (close <= open) break
      end--
      continue
    }
    break
  }
  return url.slice(0, end)
}

/** Split plain text into text and URL segments, so links need no v-html. */
export function linkify(text: string): Segment[] {
  const segments: Segment[] = []
  let cursor = 0

  for (const match of text.matchAll(URL_PATTERN)) {
    const start = match.index
    const url = trimTrailingPunctuation(match[0])

    if (start > cursor) {
      segments.push({ type: 'text', value: text.slice(cursor, start) })
    }
    segments.push({ type: 'link', value: url })

    // Right after the trimmed URL, so the next text segment keeps the full stop.
    cursor = start + url.length
  }

  if (cursor < text.length) {
    segments.push({ type: 'text', value: text.slice(cursor) })
  }

  return segments
}
