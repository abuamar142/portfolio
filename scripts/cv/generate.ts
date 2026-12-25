/**
 * Generate the CV in both languages from live portfolio-service data:
 * public/cv.pdf (English) and public/cv-id.pdf (Indonesian).
 *
 * Usage: `bun scripts/cv/generate.ts` (also part of `bun run build`).
 * - Prints via puppeteer-bundled Chromium (dev dependency, cached in
 *   ~/.cache/puppeteer; no apt browser, no snap, no service).
 * - Backend unreachable, invalid shape or more than two pages = hard fail.
 */
import { writeFile } from 'node:fs/promises'
import puppeteer, { type Page } from 'puppeteer'
import type { Portfolio } from '../../src/types/portfolio'
import type { Post } from '../../src/types/post'
import { fetchPortfolio, fetchPosts } from '../portfolio/fetch'
import type { Lang } from './copy'
import { renderCvHtml } from './template'

const FILES: Record<Lang, URL> = {
  en: new URL('../../public/cv.pdf', import.meta.url),
  id: new URL('../../public/cv-id.pdf', import.meta.url),
}
const MAX_PAGES = 2
/** Type sizes to try: a new job or skill may cost a little size, not a page. */
const SCALES = [1, 0.96, 0.92, 0.88]

const pageCount = (pdf: Uint8Array) =>
  Buffer.from(pdf)
    .toString('latin1')
    .match(/\/Type\s*\/Page\b/g)?.length ?? 0

async function print(page: Page, data: Portfolio, posts: Post[], lang: Lang): Promise<Uint8Array> {
  for (const scale of SCALES) {
    await page.setContent(renderCvHtml(data, posts, lang, scale), { waitUntil: 'domcontentloaded' })
    const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true })
    const pages = pageCount(pdf)
    if (pages > 0 && pages <= MAX_PAGES) {
      console.log(`CV ${lang}: ${pages} pages at scale ${scale}, ${pdf.length} bytes`)
      return pdf
    }
  }
  throw new Error(`CV ${lang} does not fit on ${MAX_PAGES} pages: shorten scripts/cv/copy.ts`)
}

const [data, posts] = await Promise.all([fetchPortfolio(), fetchPosts('posts')])
const browser = await puppeteer.launch({
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
})
try {
  const page = await browser.newPage()
  await writeFile(FILES.en, await print(page, data, posts, 'en'))
  await writeFile(FILES.id, await print(page, data, posts, 'id'))
} finally {
  await browser.close()
}
