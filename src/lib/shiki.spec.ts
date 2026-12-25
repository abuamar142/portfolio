import { describe, expect, it } from 'vitest'
import { highlight, highlightCodeBlocks } from '@/lib/shiki'

function article(html: string): HTMLElement {
  const el = document.createElement('div')
  el.innerHTML = html
  return el
}

describe('highlight', () => {
  it('returns nothing for a language without a grammar', async () => {
    expect(await highlight('void main() {}', 'dart', false)).toBe('')
  })
})

describe('highlightCodeBlocks', () => {
  it('paints a fenced block and keeps its text', async () => {
    const root = article('<pre><code class="language-bash">echo hi</code></pre>')

    await highlightCodeBlocks(root, false)

    expect(root.querySelector('pre')?.className).toContain('shiki')
    expect(root.textContent).toContain('echo hi')
  })

  it('leaves a block with no bundled grammar untouched', async () => {
    const original = '<pre><code class="language-nginx">server { listen 80; }</code></pre>'
    const root = article(original)

    await highlightCodeBlocks(root, false)

    expect(root.querySelector('pre')?.outerHTML).toBe(original)
  })

  it('colours tsx and jsx, which share the TypeScript grammars', async () => {
    const root = article(
      '<pre><code class="language-tsx">const x = &lt;div /&gt;</code></pre>'
      + '<pre><code class="language-jsx">const y = &lt;span /&gt;</code></pre>',
    )

    await highlightCodeBlocks(root, false)

    expect(root.querySelectorAll('pre.shiki').length).toBe(2)
  })

  it('drops the theme background so the site surface shows through', async () => {
    const root = article('<pre><code class="language-bash">echo hi</code></pre>')

    await highlightCodeBlocks(root, true)

    const pre = root.querySelector('pre')!
    expect(pre.getAttribute('style') || '').not.toContain('background-color')
  })

  it('ends in the last theme when the theme flips while painting', async () => {
    const dark = article('<pre><code class="language-sql">select 1</code></pre>')
    await highlightCodeBlocks(dark, true)

    const root = article('<pre><code class="language-sql">select 1</code></pre>')
    await Promise.all([highlightCodeBlocks(root, false), highlightCodeBlocks(root, true)])

    expect(root.innerHTML).toBe(dark.innerHTML)
  })
})
