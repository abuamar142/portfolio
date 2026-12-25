import './assets/main.css'

import { ViteSSG } from 'vite-ssg'
import { createI18n } from 'vue-i18n'

import App from './App.vue'
import { routes } from './router'

import en from './locales/en'
import id from './locales/id'

import { vReveal } from './composables/useReveal'
import { glideTo, jumpTo } from './motion/smoothScroll'
import { installPageTransitions } from './motion/viewTransition'

/**
 * Off-screen landing sections are laid out with an estimated height
 * (`content-visibility: auto` in main.css), so a scroll target below them is
 * computed too high and the jump stops thousands of pixels short. Render them
 * once, for as long as the browser needs to remember their real heights: one
 * frame to lay out, one for "show more" toggles to appear (ExpandableText
 * measures itself), one to record the result.
 */
async function measureSections() {
  const root = document.documentElement
  root.classList.add('measure-sections')
  for (let frame = 0; frame < 3; frame++) {
    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
  root.classList.remove('measure-sections')
}

/**
 * The landing page is prerendered with its content, so take that markup over
 * instead of clearing and redrawing it. Other pages keep redrawing: their first
 * client render depends on the query string and the stored session, which the
 * prerendered markup knows nothing about.
 */
const hydration = import.meta.env.PROD && !import.meta.env.SSR && location.pathname === '/'

// https://github.com/antfu-collective/vite-ssg
export const createApp = ViteSSG(
  App,
  {
    routes,
    base: import.meta.env.BASE_URL,
    async scrollBehavior(to, from, savedPosition) {
      // The scroll helpers move the page themselves, so nothing is returned:
      // the router's own scrolling would fight with Lenis.
      if (savedPosition) {
        // Adds its class synchronously, so the jump already sees real heights.
        void measureSections()
        jumpTo(savedPosition.top)
        return
      }
      if (to.hash) {
        const id = decodeURIComponent(to.hash.slice(1))
        // Section targets mount with the landing page chunk — wait for the
        // element before scrolling.
        const deadline = Date.now() + 8000
        while (!document.getElementById(id) && Date.now() < deadline) {
          await new Promise((resolve) => setTimeout(resolve, 100))
        }
        const target = document.getElementById(id)
        if (target) {
          await measureSections()
          glideTo(target, 72) // Clear the sticky masthead
          return
        }
      }
      jumpTo(0)
      return
    },
  },
  ({ app, router, isClient }) => {
    // Create the i18n instance inside the hook so every prerendered page render
    // gets a fresh instance (no shared locale state across page renders).
    const i18n = createI18n({
      legacy: false, // Enable composition API mode
      locale: 'id', // default locale
      fallbackLocale: 'en',
      messages: {
        en,
        id,
      },
    })
    app.use(i18n)
    app.directive('reveal', vReveal)

    // Head (@unhead/vue) is registered automatically by vite-ssg
    // (`useHead: true` client option default) — no manual createHead needed.

    if (isClient) {
      installPageTransitions(router)
      // Set by the inline script that vite.config.ts adds to index.html. The app
      // mounts right after this resolves, before the browser can paint.
      void router.isReady().then(() => document.documentElement.classList.remove('app-shell'))
    }
  },
  { hydration },
)
