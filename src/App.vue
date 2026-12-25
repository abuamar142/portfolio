<template>
  <LazyMotion :features="loadMotionFeatures" strict>
    <MotionConfig reduced-motion="user">
      <div class="flex min-h-screen flex-col bg-base-100">
        <a
          href="#main-content"
          class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:bg-primary focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:font-semibold focus:text-primary-content"
        >
          Skip to content
        </a>
        <AppHeader @search="searchOpen = true" />
        <main id="main-content" class="flex-1">
          <router-view />
        </main>
        <AppFooter />

        <!-- Drawn when first opened: the page start is too busy for hidden dialogs. -->
        <AuthModal
          v-if="authOpened"
          :show="showAuth"
          @close="closeAuth"
          @authenticated="runAuthIntent"
        />
        <CommandPalette v-if="searchOpened" :open="searchOpen" @close="searchOpen = false" />

        <!-- Errors interrupt a screen reader; the rest waits for a pause. -->
        <div
          class="toast toast-end toast-bottom z-[200]"
          role="status"
          aria-live="polite"
          aria-atomic="false"
        >
          <div
            v-for="t in toasts"
            :key="t.id"
            :class="['alert shadow-lg', ALERT_CLASS[t.type]]"
            :role="t.type === 'error' ? 'alert' : undefined"
            :aria-live="t.type === 'error' ? 'assertive' : undefined"
          >
            <span>{{ t.message }}</span>
            <button
              type="button"
              class="btn btn-ghost btn-sm"
              :aria-label="$t('common.dismiss')"
              @click="dismiss(t.id)"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        </div>
      </div>
    </MotionConfig>
  </LazyMotion>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useI18n } from 'vue-i18n'
import { LazyMotion, MotionConfig } from 'motion-v'
import { loadMotionFeatures } from '@/motion/features'
import { startSmoothScroll } from '@/motion/smoothScroll'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import AuthModal from '@/components/AuthModal.vue'
import CommandPalette from '@/components/CommandPalette.vue'
import { useAuth, onAuthFailed, runAuthIntent } from '@/composables/useAuth'
import { useToast, type ToastType } from '@/composables/useToast'
import { usePortfolio } from '@/composables/usePortfolio'
import { SITE_URL } from '@/site'

const { toasts, dismiss, info } = useToast()
const { showAuth, closeAuth, logout, openAuth } = useAuth()
const { refresh } = usePortfolio()
const route = useRoute()
const { locale, t } = useI18n()

const ALERT_CLASS: Record<ToastType, string> = {
  success: 'alert-success',
  error: 'alert-error',
  info: 'alert-info',
}

const searchOpen = ref(false)
const searchOpened = ref(false)
const authOpened = ref(false)
watch(searchOpen, () => (searchOpened.value = true), { once: true })
watch(showAuth, () => (authOpened.value = true), { once: true })

function onGlobalKeydown(event: KeyboardEvent) {
  const el = event.target as HTMLElement
  // Ctrl+K may mean something local in a textarea; one-line fields still open search.
  if (el.tagName === 'TEXTAREA' || el.isContentEditable) return
  const modifier = event.metaKey || event.ctrlKey
  // Autofill dispatches keydown without a key.
  if (event.key?.toLowerCase() === 'k' && modifier) {
    event.preventDefault()
    searchOpen.value = !searchOpen.value
  } else if (event.key === '/' && !modifier && !['INPUT', 'SELECT'].includes(el.tagName)) {
    event.preventDefault()
    searchOpen.value = true
  }
}

let offAuthFailed: (() => void) | null = null

onMounted(() => {
  // Every route shows the identity; the page starts from the data of the last build.
  void refresh()
  void startSmoothScroll()
  window.addEventListener('keydown', onGlobalKeydown)
  offAuthFailed = onAuthFailed(() => {
    logout()
    info(t('auth.sessionExpired'))
    openAuth()
  })
})
onUnmounted(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
  offAuthFailed?.()
})

// One canonical per route: path only (query/hash excluded), root keeps the
// trailing slash to match the sitemap's `https://abuamar.online/` entry.
const canonicalUrl = computed(() => new URL(route.path, SITE_URL).href)

const siteDescription = computed(() => t('head.siteDescription'))
useHead({
  htmlAttrs: { lang: locale },
  titleTemplate: (title) => (title ? `${title} | Abu Amar` : 'Abu Amar - Portfolio'),
  meta: [
    { name: 'description', content: siteDescription },
    { property: 'og:site_name', content: 'Abu Amar' },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: 'Abu Amar - Portfolio' },
    { property: 'og:description', content: siteDescription },
    { property: 'og:image', content: `${SITE_URL}/og-default.png` },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
  link: [
    { rel: 'canonical', href: canonicalUrl },
    { rel: 'alternate', type: 'application/rss+xml', title: 'Blog Abu Amar', href: '/rss.xml' },
  ],
  script: [
    {
      type: 'application/ld+json',
      textContent: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            url: `${SITE_URL}/`,
            name: 'Abu Amar',
            inLanguage: 'id-ID',
            publisher: { '@id': `${SITE_URL}/#person` },
          },
          {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: 'M. Abu Amar Al Badawi',
            url: `${SITE_URL}/`,
            jobTitle: 'Software Engineer',
            sameAs: ['https://github.com/abuamar142', 'https://linkedin.com/in/abu-amar'],
          },
        ],
      }),
    },
  ],
})
</script>
