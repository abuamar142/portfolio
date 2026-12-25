/// <reference lib="dom" />
/**
 * Images that chat apps and social networks show with a shared link:
 * public/og-default.png for the site, public/og/<slug>.png for each post and
 * public/og/en/<slug>.png for its English version.
 *
 * Usage: `bun scripts/og/generate.ts` (also part of `bun run build`), after
 * scripts/portfolio/snapshot.ts, which saves the posts.
 */
import { mkdir, readFile, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer'
import type { Post } from '../../src/types/post'

const NAME = 'M. Abu Amar Al Badawi'
const SITE = 'abuamar.online'

interface Card {
  /** Path below public/. */
  file: string
  label: string
  title: string
  footer: string
}

const posts: Post[] = JSON.parse(
  await readFile(new URL('../../src/generated/posts.json', import.meta.url), 'utf8'),
)

const cards: Card[] = [
  { file: 'og-default.png', label: 'Portfolio', title: NAME, footer: 'Software Engineer' },
  ...posts.map((post) => ({
    file: `og/${post.slug}.png`,
    label: 'Tulisan',
    title: post.title,
    footer: NAME,
  })),
  ...posts.flatMap(({ slug, en }) =>
    en?.title
      ? [{ file: `og/en/${slug}.png`, label: 'Writing', title: en.title, footer: NAME }]
      : [],
  ),
]

const publicFile = (path: string) => fileURLToPath(new URL(`../../public/${path}`, import.meta.url))

const fontFace = async (family: string, file: string, weight: string) => {
  const font = await readFile(new URL(`../../src/assets/fonts/${file}.woff2`, import.meta.url))
  return `@font-face { font-family: '${family}'; font-weight: ${weight}; src: url(data:font/woff2;base64,${font.toString('base64')}); }`
}

const html = `<!doctype html>
<style>
  ${await fontFace('Newsreader', 'newsreader', '400 500')}
  ${await fontFace('IBM Plex Sans', 'ibm-plex-sans', '400 600')}
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; padding: 72px 80px 60px; display: flex; flex-direction: column; background: #f3f4ef; color: #1c2422; font: 500 26px/1.2 'IBM Plex Sans'; }
  .label { display: flex; align-items: center; gap: 18px; font-size: 24px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; }
  .marker { width: 7px; height: 32px; background: #d65a3a; }
  .rule { flex: 1; height: 2px; background: #aab8b1; }
  main { flex: 1; min-height: 0; display: flex; align-items: center; }
  h1 { font: 400 96px/1.04 'Newsreader'; letter-spacing: -0.015em; text-wrap: balance; }
  footer { display: flex; justify-content: space-between; padding-top: 28px; border-top: 2px solid #aab8b1; color: #4e5a56; }
  footer span:last-child { color: #b8442a; }
</style>
<div class="label"><span class="marker"></span><span id="label"></span><span class="rule"></span></div>
<main><h1 id="title"></h1></main>
<footer><span id="footer"></span><span>${SITE}</span></footer>`

// Emptied first, so a deleted post leaves no image behind.
await rm(publicFile('og'), { recursive: true, force: true })
await mkdir(publicFile('og/en'), { recursive: true })
const browser = await puppeteer.launch({
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
})
try {
  const page = await browser.newPage()
  await page.setViewport({ width: 1200, height: 630 })
  await page.setContent(html)
  for (const card of cards) {
    await page.evaluate(async ({ label, title, footer }) => {
      const set = (id: string, text: string) => {
        const element = document.getElementById(id)!
        element.textContent = text
        return element
      }
      set('label', label)
      set('footer', footer)
      const heading = set('title', title)
      await document.fonts.ready
      // Largest size at which the title leaves some air above and below.
      const room = heading.parentElement!.clientHeight - 48
      let size = 96
      do heading.style.fontSize = `${size}px`
      while (heading.offsetHeight > room && (size -= 4) > 40)
    }, card)
    await page.screenshot({ path: publicFile(card.file) as `${string}.png` })
  }
} finally {
  await browser.close()
}
console.log(`Share images: ${cards.length}`)
