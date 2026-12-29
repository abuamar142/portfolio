import './assets/main.css'

import { ViteSSG } from 'vite-ssg'
import { createI18n } from 'vue-i18n'

import App from './App.vue'
import { routes } from './router'

import en from './locales/en'
import id from './locales/id'

import { vReveal } from './composables/useReveal'
import { homePath, isHome } from './lib/homePath'
import { savedLanguage } from './lib/language'
import { measureSections } from './motion/sectionHeights'
import { glideTo, jumpTo } from './motion/smoothScroll'
import { installPageTransitions } from './motion/viewTransition'
import { countVisit, visitSource } from './services/visits'

/**
 * The landing page is prerendered with its content, so take that markup over
 * instead of clearing and redrawing it. Other pages keep redrawing: their first
 * client render depends on the query string and the stored session, which the
 * prerendered markup knows nothing about. index.html sends a visitor who chose
 * English from / to /en.
 */
const locale = savedLanguage()
const hydration =
  import.meta.env.PROD &&
  !import.meta.env.SSR &&
  (location.pathname === '/en' || (location.pathname === '/' && locale === 'id'))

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
      // Only the language changed: stay where the visitor is reading.
      if (isHome(to.path) && isHome(from.path) && !to.hash && to.path !== from.path) return
      if (to.hash) {
        const id = decodeURIComponent(to.hash.slice(1))
        const arrival = from.matched.length === 0
        // On arrival the prerendered page is still there, and the app is about
        // to replace it: a target found now would be gone before the scroll.
        if (arrival) await new Promise(requestAnimationFrame)
        // Section targets mount with the landing page chunk — wait for the
        // element before scrolling.
        const deadline = Date.now() + 8000
        while (!document.getElementById(id) && Date.now() < deadline) {
          await new Promise((resolve) => setTimeout(resolve, 100))
        }
        const target = document.getElementById(id)
        if (target) {
          await measureSections()
          // Clear the masthead, or the row that a page keeps right below it: up
          // against that one, so that its border and the target's are one line.
          const row = document.querySelector<HTMLElement>('[data-sticky-row]')
          const clearance = row
            ? parseFloat(getComputedStyle(row).top) + row.offsetHeight - 1
            : 72
          // Lenis starts shortly after the arrival and would cut a glide short.
          if (arrival) jumpTo(target.getBoundingClientRect().top + window.scrollY - clearance)
          else glideTo(target, clearance)
          return
        }
      }
      jumpTo(0)
    },
  },
  ({ app, router, isClient }) => {
    // Created here so prerendered pages do not share locale state.
    const i18n = createI18n({
      legacy: false,
      locale,
      fallbackLocale: 'en',
      messages: { en, id },
    })
    app.use(i18n)
    // Links lead to /, whose English version is /en.
    router.beforeEach((to) => {
      const path = homePath(i18n.global.locale.value)
      if (to.path === '/' && path !== '/') return { path, query: to.query, hash: to.hash }
    })
    // An English address decides the language, whatever was saved.
    router.afterEach((to, from) => {
      if (to.path === '/en' || to.path.startsWith('/en/')) i18n.global.locale.value = 'en'
      else if (from.path === `/en${to.path}`) i18n.global.locale.value = 'id'
    })
    app.directive('reveal', vReveal)

    if (isClient) {
      installPageTransitions(router)
      router.afterEach((to, from, failure) => {
        const arrival = from.matched.length === 0
        if (failure || (!arrival && to.path === from.path)) return
        if (!arrival && isHome(to.path) && isHome(from.path)) return
        if (to.name === 'not-found' || to.name === 'dashboard') return
        countVisit(to.path, arrival ? visitSource() : '')
      })
      // Set by the inline scripts in index.html and vite.config.ts. The app mounts
      // right after this resolves, before the browser can paint.
      void router.isReady().then(() => document.documentElement.classList.remove('app-shell'))
    }
  },
  { hydration },
)
