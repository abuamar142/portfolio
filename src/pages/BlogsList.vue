<template>
  <PageShell id="blogs" :title="$t('headings.blog')">
    <template #meta>
      <p class="data">
        {{ totalPosts }} {{ $t('blog.posts') }}
      </p>
    </template>

      <!-- Category filter -->
      <div class="chip-rail flex items-center gap-2 md:flex-wrap">
        <span class="mr-1 text-sm text-ink-3 max-md:hidden">{{ $t('blog.filters.label') }}</span>
        <button
          type="button"
          class="chip min-h-11 px-4 transition-colors"
          :class="
            selectedCategory === ''
              ? 'chip-accent'
              : 'hover:border-base-content/25 hover:text-base-content'
          "
          :aria-pressed="selectedCategory === ''"
          @click="selectedCategory = ''"
        >
          {{ $t('blog.filters.all') }}
        </button>
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="chip min-h-11 px-4 transition-colors"
          :class="
            selectedCategory === cat
              ? 'chip-accent'
              : 'hover:border-base-content/25 hover:text-base-content'
          "
          :aria-pressed="selectedCategory === cat"
          @click="selectedCategory = selectedCategory === cat ? '' : cat"
        >
          {{ cat }}
        </button>
      </div>

      <!-- Search -->
      <div class="mt-6">
        <SearchInput
          v-model="searchQuery"
          :placeholder="$t('blog.searchPlaceholder')"
        />
      </div>

      <!-- Loading -->
      <div v-if="loading" class="mt-12 border-t border-base-300" role="status">
        <div v-for="i in 3" :key="i" class="row animate-pulse py-6">
          <div class="h-3 w-24 bg-hairline-light"></div>
          <div class="mt-4 h-5 w-3/4 bg-hairline-light"></div>
          <div class="mt-3 h-3 w-full bg-hairline-light"></div>
        </div>
      </div>

      <!-- Error -->
      <ErrorState v-else-if="error" variant="inline" class="mt-12 text-center" :message="$t('blog.error')">
        <BaseButton class="mt-6" variant="outline" size="sm" @click="loadPosts">
          {{ $t('blog.retry') }}
        </BaseButton>
      </ErrorState>

      <!-- Empty -->
      <div v-else-if="filteredPosts.length === 0" class="panel mt-12 p-8 text-center">
        <p class="text-ink-2">{{ $t('blog.noResults') }}</p>
      </div>

      <!-- Posts -->
      <ul v-else class="mt-12 border-t border-base-300">
        <li v-for="post in filteredPosts" :key="post.slug" class="row">
          <router-link :to="`/blogs/${post.slug}`" class="group block py-6">
            <div v-if="post.tags && post.tags.length" class="flex flex-wrap gap-2">
              <TagChip
                v-for="tag in post.tags.slice(0, 3)"
                :key="tag.tag || String(tag)"
                :tag="tag.tag || String(tag)"
              />
            </div>
            <h2
              class="font-display text-xl leading-snug tracking-tight text-base-content transition-colors group-hover:text-primary"
              :class="{ 'mt-3': post.tags?.length }"
            >
              {{ post.title }}
            </h2>
            <p class="mt-2 font-mono text-[11px] uppercase tracking-wider text-ink-3">
              <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time>
              <span aria-hidden="true"> · </span>
              {{ post.readingTime }} {{ $t('blog.readTimeShort') }}
            </p>
            <p v-if="post.excerpt" class="mt-3 line-clamp-2 max-w-[72ch] text-sm leading-relaxed text-ink-2">
              {{ post.excerpt }}
            </p>
          </router-link>
        </li>
      </ul>

      <!-- Pagination -->
      <nav
        v-if="totalPages > 1"
        class="mt-12 flex flex-wrap items-center justify-center gap-1"
        :aria-label="$t('navigation.blog')"
      >
        <button
          type="button"
          class="btn btn-square h-11 w-11"
          :disabled="currentPage === 1"
          :aria-label="$t('blog.previous')"
          @click="goToPage(currentPage - 1)"
        >
          <ArrowLeft class="size-4" aria-hidden="true" />
        </button>
        <button
          v-for="page in totalPages"
          :key="page"
          type="button"
          class="btn h-11 min-w-11 font-mono"
          :class="page === currentPage ? 'btn-primary' : 'btn-ghost'"
          :aria-current="page === currentPage ? 'page' : undefined"
          :aria-label="`${$t('blog.page')} ${page}`"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>
        <button
          type="button"
          class="btn btn-square h-11 w-11"
          :disabled="currentPage === totalPages"
          :aria-label="$t('blog.next')"
          @click="goToPage(currentPage + 1)"
        >
          <ArrowRight class="size-4" aria-hidden="true" />
        </button>
      </nav>
  </PageShell>
</template>

<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, ref, watch } from 'vue'
import { useHead } from '@unhead/vue'
import { useI18n } from 'vue-i18n'
import TagChip from '@/components/ui/TagChip.vue'
import { ArrowLeft, ArrowRight } from 'lucide-vue-next'
import { usePosts, type Post } from '@/composables/usePosts'
import { loadPosts as loadAllPosts } from '../../scripts/blog/content'
import { useQueryStringRef, useQueryNumberRef } from '@/composables/useQueryRef'
import { formatDateShort } from '@/lib/formatDate'
import PageShell from '@/components/layout/PageShell.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import SearchInput from '@/components/ui/SearchInput.vue'

// — Per-page SEO head (baked into the prerendered HTML + SPA client) —
// Overrides App.vue's `| Abu Amar` titleTemplate so the title is exactly
// "Blog — Abu Amar" without doubling the site name.
useHead({
  title: 'Blog - Abu Amar',
  titleTemplate: '%s',
  meta: [
    { name: 'description', content: 'Blog by Abu Amar - tutorials, notes, and updates on mobile & full-stack development.' },
    { property: 'og:title', content: 'Blog - Abu Amar' },
    { property: 'og:description', content: 'Tutorials, notes, and updates on mobile & full-stack development.' },
    { property: 'og:type', content: 'website' },
  ],
  script: [
    {
      type: 'application/ld+json',
      textContent: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Blog - Abu Amar',
        url: 'https://abuamar.online/blogs',
        inLanguage: 'id-ID',
        author: { '@id': 'https://abuamar.online/#person' },
      }),
    },
  ],
})

const { locale } = useI18n()
const { listPublished } = usePosts()
const posts = ref<Post[]>([])
const loading = ref(false)
const error = ref('')
const searchQuery = useQueryStringRef<string>('q', '')
const selectedCategory = useQueryStringRef<string>('category', '')
const currentPage = useQueryNumberRef('page', 1)
const totalPosts = ref(0)
const postsPerPage = 6

function inCategory(title: string, tags: string[], category: string): boolean {
  const needle = category.toLowerCase()
  return [title, ...tags].some((text) => text.toLowerCase().includes(needle))
}

/** Only categories that have a post: the others would lead to an empty list. */
const categories = ['Mobile', 'Web', 'Backend', 'DevOps', 'Tools'].filter((category) =>
  loadAllPosts().some((post) => inCategory(post.title, post.tags, category)),
)

const totalPages = computed(() => Math.max(1, Math.ceil(totalPosts.value / postsPerPage)))
const filteredPosts = computed(() => {
  const cat = selectedCategory.value
  const query = searchQuery.value.trim().toLowerCase()
  return posts.value.filter((p) => {
    const tags = (p.tags || []).map((t) => (typeof t === 'string' ? t : (t.tag ?? '')).toLowerCase())
    if (cat && !inCategory(p.title, tags, cat)) return false
    // The backend ignores the `search` param (it returns every post for any
    // query), so the visible filtering happens here on the loaded page.
    if (query) {
      const haystack = `${p.title || ''} ${p.excerpt || ''} ${tags.join(' ')}`.toLowerCase()
      if (!haystack.includes(query)) return false
    }
    return true
  })
})
async function loadPosts() {
  try {
    loading.value = true
    error.value = ''
    const r = await listPublished({
      locale: locale.value,
      search: searchQuery.value,
      limit: postsPerPage,
      offset: (currentPage.value - 1) * postsPerPage,
    })
    posts.value = r.posts
    totalPosts.value = r.total
  } catch (e: unknown) {
    error.value = (e instanceof Error ? e.message : null) || 'Failed to load posts'
  } finally {
    loading.value = false
  }
}

// — Prerender-time data fetch —
// onServerPrefetch runs only during SSG/SSR: the first page of posts is
// fetched at build time so the prerendered /blogs HTML contains the post
// links. The try/catch keeps an API hiccup from failing the build. On the
// client this hook never fires — the existing onMounted flow below keeps the
// loading/empty states working as before.
onServerPrefetch(async () => {
  try {
    await loadPosts()
  } catch {
    // loadPosts already captured the error state; never fail the prerender.
  }
})
let searchTimer: ReturnType<typeof setTimeout> | undefined
watch(searchQuery, () => {
  currentPage.value = 1
  clearTimeout(searchTimer)
  searchTimer = setTimeout(loadPosts, 300)
})
function goToPage(p: number) {
  if (p < 1 || p > totalPages.value) return
  currentPage.value = p
  loadPosts()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function formatDate(iso?: string | null) {
  return formatDateShort(iso, locale.value)
}
watch(locale, () => {
  currentPage.value = 1
  loadPosts()
})
onMounted(loadPosts)
</script>
