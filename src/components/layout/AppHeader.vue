<template>
  <!-- Dossier spine: fixed progress rail (≥1100px), numbered on the landing page. -->
  <nav class="spine" aria-label="Sections">
    <span class="spine-track" aria-hidden="true"></span>
    <span class="spine-progress" aria-hidden="true"></span>
    <div v-if="isHome(route.path)" class="spine-labels">
      <router-link
        v-for="item in sectionNav"
        :key="item.id"
        :to="{ path: homePath(locale), hash: '#' + item.id }"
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
        :to="homePath(locale)"
        class="masthead-name flex min-h-11 min-w-0 items-center"
        @click="isMenuOpen = false"
      >
        <!-- The full name with its degree does not fit beside the controls on a phone. -->
        <span class="sm:hidden">{{ identity?.nickname ?? '' }}</span>
        <span class="truncate max-sm:hidden">{{ identity?.fullname ?? '' }}</span>
      </router-link>

      <nav class="masthead-nav hidden min-[1200px]:flex" aria-label="Primary">
        <router-link
          v-for="item in mastheadNav"
          :key="item.id"
          :to="{ path: homePath(locale), hash: '#' + item.id }"
          :class="{ 'is-active': activeSection === item.id }"
        >
          {{ $t(item.label) }}
        </router-link>
        <router-link to="/explore" :class="{ 'is-active': isExploreRoute }">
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
  <nav v-if="isHome(route.path)" ref="strip" class="spine-mobile" aria-label="Sections">
    <div class="spine-mobile-inner">
      <router-link
        v-for="item in sectionNav"
        :key="item.id"
        :to="{ path: homePath(locale), hash: '#' + item.id }"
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
import { useI18n } from 'vue-i18n'
import { Menu, Search as SearchIcon, X } from 'lucide-vue-next'
import LanguageDropdown from '@/components/LanguageDropdown.vue'
import MobileMenu from '@/components/layout/MobileMenu.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useIdentity, useResumeHref } from '@/composables/useIdentity'
import { usePortfolio } from '@/composables/usePortfolio'
import { homePath, isHome } from '@/lib/homePath'
import { sectionNav } from '@/lib/sectionNav'

defineEmits<{ search: [] }>()

const { identity } = useIdentity()
const resumeHref = useResumeHref()
const { loading } = usePortfolio()
const route = useRoute()
const { locale } = useI18n()
const isMenuOpen = ref(false)
const activeSection = ref('')
const strip = useTemplateRef<HTMLElement>('strip')

/** The writing has no room here, and "Tools & writing" beside it leads there. */
const mastheadNav = sectionNav.filter((item) => item.id !== 'writing')

/** Mobile menu. The other pages live one tap deeper, behind /explore. */
const fullNav = [
  ...sectionNav.map((item) => ({
    href: `/#${item.id}`,
    no: item.no,
    label: item.label,
  })),
  { href: '/explore', no: '', label: 'navigation.explore' },
  { href: '/feedback', no: '', label: 'feedback.title' },
]

/** The tools and the blog all live under "Explore". */
const isExploreRoute = computed(
  () => !['home', 'dashboard', 'not-found', undefined].includes(route.name as string | undefined),
)

/* Scrollspy, rebuilt on every entry to '/': the sections unmount in between.
   The landing page is a lazy chunk, so connecting polls until they exist.
   The hero has no nav entry, but reaching it clears the highlight. */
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
    if (!isHome(route.path)) return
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
    if (!isHome(path)) stopScrollspy()
    else if (!isLoading) startScrollspy()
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

onBeforeUnmount(stopScrollspy)
</script>
