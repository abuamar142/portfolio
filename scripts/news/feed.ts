/// <reference lib="dom" />
import { JSDOM } from 'jsdom'

export interface Entry {
  source: string
  title: string
  url: string
  published: Date
  /** What the feed carries: a teaser or the whole article. */
  text: string
}

// One window for all documents: creating one takes longer than the parsing.
const parser = new new JSDOM('').window.DOMParser()

/** Readable text of an article page or of the HTML inside a feed. */
export function readableText(html: string): string {
  const document = parser.parseFromString(html, 'text/html')
  document
    .querySelectorAll('script, style, noscript, nav, header, footer, aside, form, svg')
    .forEach((element) => element.remove())
  const root = document.querySelector('article') ?? document.querySelector('main') ?? document.body
  // Without this, the end of a block runs into the start of the next one.
  root.querySelectorAll('p, li, h1, h2, h3, h4, pre, div, br, tr').forEach((el) => el.append(' '))
  return (root.textContent ?? '').replace(/\s+/g, ' ').trim()
}

/** Without the parameters that tell the publisher which feed a reader came from. */
function withoutTracking(link: string): string {
  const url = new URL(link)
  for (const name of [...url.searchParams.keys()]) {
    if (name.startsWith('utm_')) url.searchParams.delete(name)
  }
  return url.href
}

/**
 * Entries of an RSS or Atom feed that are newer than `since`. Those without a
 * date or an https link are left out. Fails on anything that is not a feed.
 */
export function parseFeed(xml: string, source: string, since: Date): Entry[] {
  const document = parser.parseFromString(xml, 'text/xml')
  if (!document.querySelector('item, entry')) throw new Error('no entries')
  return [...document.querySelectorAll('item, entry')].flatMap((node) => {
    const child = (...names: string[]) =>
      names
        .map((name) => [...node.children].find((el) => el.nodeName === name)?.textContent?.trim())
        .find(Boolean) ?? ''
    const links = [...node.children].filter((el) => el.nodeName === 'link')
    const link = links.find((el) => (el.getAttribute('rel') ?? 'alternate') === 'alternate')
    const url = (link?.getAttribute('href') ?? link?.textContent ?? '').trim()
    const published = new Date(child('pubDate', 'published', 'updated', 'dc:date'))
    // An invalid date is not newer than anything either.
    if (!url.startsWith('https://') || !(published > since)) return []
    return [
      {
        source,
        title: readableText(child('title')),
        url: withoutTracking(url),
        published,
        text: readableText(child('content:encoded', 'content', 'description', 'summary')),
      },
    ]
  })
}
