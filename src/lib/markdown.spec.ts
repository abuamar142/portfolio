import { describe, expect, it } from 'vitest'
import { readingTime, renderMarkdown } from './markdown'

describe('renderMarkdown', () => {
  it('renders headings, tables and fenced code with its language', () => {
    const html = renderMarkdown('## Judul\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n```ts\nconst a = 1\n```')
    expect(html).toContain('<h2>Judul</h2>')
    expect(html).toContain('<td>1</td>')
    expect(html).toContain('class="language-ts"')
  })
})

describe('readingTime', () => {
  it('counts prose at 200 words a minute, at least one minute', () => {
    expect(readingTime('')).toBe(1)
    expect(readingTime('kata '.repeat(200))).toBe(1)
    expect(readingTime('kata '.repeat(201))).toBe(2)
  })

  it('leaves out code and link addresses', () => {
    const code = '```\n' + 'x '.repeat(1000) + '\n```'
    expect(readingTime(`${'kata '.repeat(199)}[satu](https://a.b/c) ${code}`)).toBe(1)
  })
})
