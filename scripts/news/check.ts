export interface NewsItem {
  title: string
  summary: string
  why: string
}

const digits = (text: string) =>
  (text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((number) => number.replace(/[.,]/g, ''))

/**
 * What is wrong with a written item, for the model to correct. The number check
 * is the important one: a figure that the article does not contain was made up.
 */
export function problems(item: NewsItem, article: string): string[] {
  const found: string[] = []
  const limits = { title: [10, 110], summary: [80, 450], why: [30, 220] } as const
  for (const field of ['title', 'summary', 'why'] as const) {
    const [min, max] = limits[field]
    const length = item[field].trim().length
    if (length < min || length > max) found.push(`${field} must have ${min} to ${max} characters`)
  }

  const text = `${item.title}\n${item.summary}\n${item.why}`
  if (/https?:|www\.|[<>[\]*|]/.test(text)) found.push('no links, HTML or Markdown')
  if (text.includes('—')) found.push('no em dashes')

  const known = new Set(digits(article))
  // "Node.js 26" is right when the article says 26.15.1.
  for (const version of article.match(/\d+(?:\.\d+)+/g) ?? []) {
    const parts = version.split('.')
    parts.forEach((_, i) => known.add(parts.slice(0, i + 1).join('')))
  }
  const unknown = [...new Set(digits(text))].filter((number) => !known.has(number))
  if (unknown.length) found.push(`numbers that are not in the article: ${unknown.join(', ')}`)
  return found
}
