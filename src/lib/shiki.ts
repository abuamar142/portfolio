import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import type { HighlighterCore } from 'shiki/core'

let highlighterPromise: Promise<HighlighterCore> | null = null

const LANG_MAP: Record<string, string> = {
  typescript: 'typescript',
  ts: 'typescript',
  tsx: 'typescript',
  jsx: 'javascript',
  javascript: 'javascript',
  js: 'javascript',
  vue: 'vue',
  html: 'html',
  css: 'css',
  json: 'json',
  go: 'go',
  python: 'python',
  py: 'python',
  bash: 'bash',
  sh: 'bash',
  shell: 'bash',
  sql: 'sql',
  yaml: 'yaml',
  yml: 'yaml',
  markdown: 'markdown',
  md: 'markdown',
  rust: 'rust',
  rs: 'rust',
  java: 'java',
  php: 'php',
  ruby: 'ruby',
  rb: 'ruby',
  c: 'c',
  cpp: 'cpp',
  'c++': 'cpp',
}

const LANG_IMPORTS: Record<string, () => Promise<unknown>> = {
  typescript: () => import('shiki/langs/typescript.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  vue: () => import('shiki/langs/vue.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  go: () => import('shiki/langs/go.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  bash: () => import('shiki/langs/bash.mjs'),
  sql: () => import('shiki/langs/sql.mjs'),
  yaml: () => import('shiki/langs/yaml.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs'),
  rust: () => import('shiki/langs/rust.mjs'),
  java: () => import('shiki/langs/java.mjs'),
  php: () => import('shiki/langs/php.mjs'),
  ruby: () => import('shiki/langs/ruby.mjs'),
  c: () => import('shiki/langs/c.mjs'),
  cpp: () => import('shiki/langs/cpp.mjs'),
}

function getHighlighter(): Promise<HighlighterCore> {
  highlighterPromise ??= createHighlighterCore({
    themes: [
      import('shiki/themes/github-light.mjs'),
      import('shiki/themes/github-dark.mjs'),
    ],
    langs: [],
    engine: createJavaScriptRegexEngine(),
  })
  return highlighterPromise
}

/**
 * Highlight code to a `<pre>`. Returns '' when there is no grammar for the
 * language or it cannot be loaded; the caller then shows the plain code.
 */
export async function highlight(
  code: string,
  lang: string,
  dark: boolean,
): Promise<string> {
  const resolved = LANG_MAP[lang.toLowerCase()]
  if (!resolved) return ''

  try {
    const highlighter = await getHighlighter()
    await highlighter.loadLanguage(
      (await LANG_IMPORTS[resolved]()) as Parameters<HighlighterCore['loadLanguage']>[0],
    )
    return highlighter.codeToHtml(code, {
      lang: resolved,
      theme: dark ? 'github-dark' : 'github-light',
    })
  } catch {
    return ''
  }
}

let latestRun = 0

/**
 * Highlight every fenced code block of a rendered article, in place. Blocks
 * without a grammar are left as they are.
 */
export async function highlightCodeBlocks(root: HTMLElement, dark: boolean): Promise<void> {
  const run = ++latestRun

  for (const pre of root.querySelectorAll('pre')) {
    const code = pre.querySelector('code')
    if (!code) continue

    // Shiki drops the fence class, so a repaint reads the language from data-lang.
    const lang = pre.dataset.lang || /language-([\w+-]+)/.exec(code.className)?.[1] || ''

    const html = await highlight(code.textContent || '', lang, dark)
    // The theme changed meanwhile: the newer run paints every block.
    if (run !== latestRun) return
    const next = new DOMParser().parseFromString(html, 'text/html').querySelector('pre')
    if (!next) continue

    // `.blog-content pre` owns the fill; Shiki's inline one would cover it.
    next.style.backgroundColor = ''
    next.dataset.lang = lang
    pre.replaceWith(next)
  }
}
