import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import generateSitemap from 'vite-ssg-sitemap'
import type { Post } from './src/types/post'

/**
 * nginx also serves index.html for URLs without a prerendered file
 * (/quotes/:id, /snippets/:id, 404s). There the landing page must not flash
 * before the router draws the right one; main.ts removes the class.
 */
const HIDE_LANDING_ELSEWHERE =
  `<script>if(location.pathname!=='/')document.documentElement.classList.add('app-shell')</script>`

/** Written by scripts/portfolio/snapshot.ts. */
const readPosts = (file: 'posts' | 'news'): Post[] =>
  JSON.parse(readFileSync(`src/generated/${file}.json`, 'utf8'))

export default defineConfig(({ mode }) => {
  return {
    plugins: [vue(), tailwindcss()],
    // Production uses vue-i18n's runtime build, which needs no `new Function`.
    // Without this flag it compiles nothing and "{n} bulan lalu" prints as is.
    define: mode === 'production' ? { __INTLIFY_JIT_COMPILATION__: 'true' } : {},
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        ...(mode === 'production'
          ? { 'vue-i18n': 'vue-i18n/dist/vue-i18n.runtime.esm-bundler.js' }
          : {}),
      },
    },
    ssgOptions: {
      script: 'async',
      // Static routes, plus one page per month of news, and per blog post and language.
      includedRoutes(paths: string[]) {
        const staticPaths = paths.filter((p) => !p.includes(':') && !p.includes('*'))
        const posts = readPosts('posts')
        const newsMonths: { month: string }[] = JSON.parse(
          readFileSync('src/generated/news-months.json', 'utf8'),
        )
        return staticPaths.concat(
          newsMonths.map(({ month }) => `/news/${month}`),
          posts.map(({ slug }) => `/blogs/${slug}`),
          posts.filter(({ en }) => en?.title).map(({ slug }) => `/en/blogs/${slug}`),
        )
      },
      // 'blogs/' is a directory of posts, so nginx serves the list as its index.
      htmlFileName: (filename: string) => (filename === 'blogs.html' ? 'blogs/index.html' : undefined),
      onPageRendered: (route: string, html: string) =>
        route === '/' ? html.replace('<head>', `<head>${HIDE_LANDING_ELSEWHERE}`) : html,
      async onFinished() {
        // Finds every prerendered page in dist by itself; passing dynamicRoutes
        // as well would list them twice.
        generateSitemap({
          hostname: 'https://abuamar.online',
          generateRobotsTxt: false,
          // The dashboard is noindex; the tools have no copy worth indexing.
          exclude: [
            // Without a digest there is nothing to find there yet.
            ...(readPosts('news').length ? [] : ['/news']),
            '/dashboard',
            '/qr',
            '/remove-bg',
            '/json',
            '/base64',
            '/hash',
            '/uuid',
            '/timestamp',
            '/jwt',
            '/tebak-kata',
            '/waktu',
            '/feedback',
          ],
        })
      },
    },
  }
})
