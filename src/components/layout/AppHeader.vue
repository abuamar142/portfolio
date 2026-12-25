<template>
  <!-- Dossier spine: fixed progress rail (≥1100px), numbered on the landing page. -->
  <nav class="spine" aria-label="Sections">
    <span class="spine-track" aria-hidden="true"></span>
    <span class="spine-progress" aria-hidden="true"></span>
    <div v-if="route.path === '/'" class="spine-labels">
      <router-link
        v-for="item in sectionNav"
        :key="item.id"
        :to="{ path: '/', hash: '#' + item.id }"
        class="spine-item"
        :class="{ 'is-active': activeSection === item.id }"
      >
        {{ item.no }}
        <span class="spine-name">{{ $t(item.label) }}</span>
      </router-link>
    </div>
  </nav>

  <header class="sticky top-0 z-50 isolate border-b border-base-300 bg-base-100">
    <div class="wrap flex min-h-14 items-center justify-between gap-3 md:gap-6">
      <router-link
        to="/"
        class="masthead-name flex min-h-11 min-w-0 items-center"
        @click="isMenuOpen = false"
      >
        <!-- The full name with its degree does not fit beside the controls on a phone. -->
        <span class="sm:hidden">{{ identity?.nickname ?? '' }}</span>
        <span class="truncate max-sm:hidden">{{ identity?.fullname ?? '' }}</span>
      </router-link>

      <nav class="masthead-nav hidden min-[1200px]:flex" aria-label="Primary">
        <router-link
          v-for="item in sectionNav"
          :key="item.id"
          :to="{ path: '/', hash: '#' + item.id }"
          :class="{ 'is-active': activeSection === item.id }"
        >
          {{ $t(item.label) }}
        </router-link>
        <router-link to="/explore" :aria-current="isExploreRoute ? 'page' : undefined">
          {{ $t('navigation.explore') }}
        </router-link>
      </nav>

      <div class="flex shrink-0 items-center gap-3">
        <!-- Language and theme move into the open menu below, so the row keeps
             only the close button. Phones reach them only there: the row keeps
             search, which has no other entry point without a keyboard. -->
        <template v-if="!isMenuOpen">
          <!-- The shortcut is the real entry point; this makes it discoverable. -->
          <button
            type="button"
            class="btn btn-ghost btn-sm min-h-11 min-w-11 gap-2"
            :aria-label="$t('cmdk.open')"
            :title="$t('cmdk.open')"
            @click="$emit('search')"
          >
            <SearchIcon class="size-4" aria-hidden="true" />
            <kbd class="hidden font-mono text-[10px] text-ink-4 min-[1200px]:inline">⌘K</kbd>
          </button>
          <LanguageDropdown class="max-sm:hidden" />
          <ThemeToggle class="max-sm:hidden" />
        </template>
        <button
          type="button"
          class="btn btn-ghost btn-square size-11 min-[1200px]:hidden"
          :aria-expanded="isMenuOpen"
          aria-controls="mobile-menu"
          :aria-label="isMenuOpen ? 'Close menu' : 'Open menu'"
          @click="isMenuOpen = !isMenuOpen"
        >
          <X v-if="isMenuOpen" class="size-5" aria-hidden="true" />
          <Menu v-else class="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>

    <MobileMenu
      :open="isMenuOpen"
      :full-nav="fullNav"
      :resume-href="resumeHref"
      @close="isMenuOpen = false"
    />
  </header>

  <!-- Numbered section strip: small screens + tablets. Landing only: elsewhere it
       would point at sections of a page the visitor is not on. -->
  <nav v-if="route.path === '/'" ref="strip" class="spine-mobile" aria-label="Sections">
    <div class="spine-mobile-inner">
      <router-link
        v-for="item in sectionNav"
        :key="item.id"
        :to="{ path: '/', hash: '#' + item.id }"
        :class="{ 'is-active': activeSection === item.id }"
      >
        <span class="marker-sm" aria-hidden="true"></span>
        {{ item.no }} / {{ $t(item.label) }}
      </router-link>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Menu, Search as SearchIcon, X } from 'lucide-vue-next'

// The palette lives in App.vue (it must survive route changes), so the header
// only asks for it.
defineEmits<{ search: [] }>()
import LanguageDropdown from '@/components/LanguageDropdown.vue'
import MobileMenu from '@/components/layout/MobileMenu.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useIdentity, useResumeHref } from '@/composables/useIdentity'
import { usePortfolio } from '@/composables/usePortfolio'

const { identity } = useIdentity()
const resumeHref = useResumeHref()
const { loading } = usePortfolio()
const route = useRoute()
const isMenuOpen = ref(false)
const activeSection = ref('')
const strip = useTemplateRef<HTMLElement>('strip')

/** In-page sections, in document order. `no` drives spine, strip and section heads. */
const sectionNav = [
  { id: 'about', no: '01', label: 'navigation.about' },
  { id: 'experiences', no: '02', label: 'navigation.experience' },
  { id: 'projects', no: '03', label: 'navigation.projects' },
  { id: 'skills', no: '04', label: 'navigation.skills' },
  { id: 'education', no: '05', label: 'navigation.education' },
  { id: 'achievements', no: '06', label: 'navigation.achievements' },
  { id: 'contact', no: '07', label: 'navigation.contact' },
]

/** Mobile menu: the numbered landing sections, then the explore hub and
 *  feedback. Always route links so they navigate home from /quotes, /blogs
 *  and /explore (a bare #hash would not).
 *
 *  Everything else lives one tap deeper, behind /explore — the menu listed
 *  seven sub-pages on top of seven sections, which on a phone is a wall of
 *  links and a second place to keep in sync with the hub. Feedback stays
 *  because it is the one page a visitor is asked to use; the dashboard does
 *  not, because it is owner-only and reached by typing its URL. */
const fullNav = [
  ...sectionNav.map((item) => ({
    href: `/#${item.id}`,
    no: item.no,
    label: item.label,
  })),
  { href: '/explore', no: '', label: 'navigation.explore' },
  { href: '/feedback', no: '', label: 'feedback.title' },
]

// "Jelajahi" stays highlighted across the whole tools/blog area, not just
// the hub itself — /links, /snippets, /qr and friends all live under it.
const EXPLORE_PATHS = [
  '/explore',
  '/blogs',
  '/quotes',
  '/snippets',
  '/links',
  '/remove-bg',
  '/qr',
  '/json',
  '/base64',
  '/hash',
  '/uuid',
  '/timestamp',
  '/jwt',
  '/tebak-kata',
  '/waktu',
  '/feedback',
]
const isExploreRoute = computed(() =>
  EXPLORE_PATHS.some((p) => route.path === p || route.path.startsWith(`${p}/`)),
)

/* ── Scrollspy ───────────────────────────────────────────────────────────────
   Lives and dies with the landing route. The landing page is a lazy chunk, so
   connecting waits for `loading` to flip and then polls briefly until every
   section id exists. Rebuilt on every entry to '/' — an observer created once
   at app mount goes stale after a route round-trip (its elements unmount).

   The hero is watched too, although it has no nav entry: reaching it is what
   clears the highlight when the visitor scrolls back to the top. */
const SPY_IDS = ['hero', ...sectionNav.map((item) => item.id)]
let observer: IntersectionObserver | null = null
let retryTimer: ReturnType<typeof setTimeout> | null = null
let retryCount = 0

const stopScrollspy = () => {
  observer?.disconnect()
  observer = null
  if (retryTimer) {
    clearTimeout(retryTimer)
    retryTimer = null
  }
  retryCount = 0
  activeSection.value = ''
}

const startScrollspy = () => {
  stopScrollspy()
  // The watcher below also runs while prerendering, where there is no window.
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return

  const connect = () => {
    if (route.path !== '/') return
    const sections = SPY_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el),
    )

    if (sections.length < SPY_IDS.length && retryCount < 30) {
      retryCount += 1
      retryTimer = setTimeout(connect, 400)
      return
    }
    if (!sections.length) return

    // Two neighbours can sit in the band at once, and the one that stays fires
    // no new entry when the other leaves. Keep the whole set and derive the
    // active section from it. Past the last section (footer) the set is empty
    // and the last highlight stays.
    const inBand = new Set<string>()
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target.id)
          else inBand.delete(entry.target.id)
        }
        activeSection.value = SPY_IDS.filter((id) => inBand.has(id)).pop() ?? activeSection.value
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    )
    sections.forEach((section) => observer?.observe(section))
  }

  connect()
}

watch(
  [() => route.path, loading],
  ([path, isLoading]) => {
    if (path === '/' && !isLoading) startScrollspy()
    else if (path !== '/') stopScrollspy()
  },
  { immediate: true },
)

// Keep the active strip cell visible on small screens (the mobile twin of the
// desktop spine). Scroll the strip itself: `scrollIntoView` on the cell also
// addresses the page, which cancels a smooth scroll to a section halfway.
watch(activeSection, async (id) => {
  if (!id || typeof document === 'undefined') return
  // Pre-flush watcher: wait for the class to land on the cell before centering.
  await nextTick()
  if (!strip.value) return
  const cell = strip.value.querySelector<HTMLElement>('a.is-active')
  const left = cell ? cell.offsetLeft - (strip.value.clientWidth - cell.offsetWidth) / 2 : 0
  strip.value.scrollTo({ left, behavior: 'instant' })
})

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') isMenuOpen.value = false
}

// Client-only lifecycle: document access stays out of SSR.
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', onKeydown)
}

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', onKeydown)
  }
  stopScrollspy()
})
</script>
