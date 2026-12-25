<template>
  <PageShell id="blogs" :title="$t('headings.blog')">
    <template #meta>
      <p class="data">
        {{ matches.length }} {{ $t('blog.posts') }} ·
        <a href="/rss.xml" class="text-voltage-ink underline underline-offset-4">RSS</a>
      </p>
    </template>

      <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div
          class="chip-rail flex items-center gap-2 md:flex-wrap"
          role="group"
          :aria-label="$t('blog.filters.label')"
        >
          <FilterChip
            group="blog-filter"
            class="px-4"
            :active="selectedCategory === ''"
            @click="selectedCategory = ''"
          >
            {{ $t('blog.filters.all') }}
          </FilterChip>
          <FilterChip
            v-for="cat in categories"
            :key="cat"
            group="blog-filter"
            class="px-4"
            :active="selectedCategory === cat"
            @click="selectedCategory = selectedCategory === cat ? '' : cat"
          >
            {{ cat }}
          </FilterChip>
        </div>

        <div class="w-full lg:w-80 lg:shrink-0">
          <SearchInput
            v-model="searchQuery"
            :placeholder="$t('blog.searchPlaceholder')"
          />
        </div>
      </div>

      <LoadingBlock v-if="!posts && status === 'loading'" />

      <ErrorState v-else-if="!posts" variant="inline" class="mt-12" :message="$t('blog.loadFailed')">
        <BaseButton class="mt-6" variant="outline" size="sm" @click="refresh">
          {{ $t('errors.retry') }}
        </BaseButton>
      </ErrorState>

      <div v-else-if="visiblePosts.length === 0" class="panel mt-12 p-8 text-center">
        <p class="text-ink-2">{{ $t('blog.noResults') }}</p>
      </div>

      <ul v-else class="mt-12 border-t border-base-300">
        <li v-for="post in visiblePosts" :key="post.slug" class="row">
          <router-link :to="`/blogs/${post.slug}`" class="group block py-6">
            <div v-if="post.tags.length" class="flex flex-wrap gap-2">
              <TagChip v-for="tag in post.tags.slice(0, 3)" :key="tag" :tag="tag" />
            </div>
            <h2
              class="font-display text-xl leading-snug tracking-tight text-base-content transition-colors group-hover:text-primary"
              :class="{ 'mt-3': post.tags.length }"
            >
              {{ post.title }}
            </h2>
            <p class="mt-2 font-mono text-[11px] uppercase tracking-wider text-ink-3">
              <time :datetime="post.date">{{ formatDateShort(post.date, locale) }}</time>
              <span aria-hidden="true"> · </span>
              {{ readingTime(post.body) }} {{ $t('blog.readTimeShort') }}
            </p>
            <p v-if="post.excerpt" class="mt-3 line-clamp-2 max-w-[72ch] text-sm leading-relaxed text-ink-2">
              {{ post.excerpt }}
            </p>
          </router-link>
        </li>
      </ul>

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
import { computed, watch } from 'vue'
import { useHead } from '@unhead/vue'
import { useI18n } from 'vue-i18n'
import TagChip from '@/components/ui/TagChip.vue'
import { ArrowLeft, ArrowRight } from 'lucide-vue-next'
import { usePosts } from '@/composables/usePosts'
import { useQueryStringRef, useQueryNumberRef } from '@/composables/useQueryRef'
import { formatDateShort } from '@/lib/formatDate'
import { readingTime } from '@/lib/markdown'
import type { Post } from '@/types/post'
import { glideTo } from '@/motion/smoothScroll'
import PageShell from '@/components/layout/PageShell.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import SearchInput from '@/components/ui/SearchInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import LoadingBlock from '@/components/ui/LoadingBlock.vue'

useHead({
  title: 'Blog - Abu Amar',
  // Replaces App.vue's template, which would repeat the site name.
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
const searchQuery = useQueryStringRef<string>('q', '')
const selectedCategory = useQueryStringRef<string>('category', '')
const currentPage = useQueryNumberRef('page', 1)

const POSTS_PER_PAGE = 6
const { posts, status, refresh } = usePosts()

const MAX_CATEGORIES = 8

function inCategory(post: Post, category: string): boolean {
  return !category || post.tags.some((tag) => tag.toLowerCase() === category.toLowerCase())
}

/** The most used tags. One with a single post is not worth a filter. */
const categories = computed(() => {
  const counts = new Map<string, number>()
  for (const tag of posts.value?.flatMap((post) => post.tags) ?? []) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts]
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_CATEGORIES)
    .map(([tag]) => tag)
})

const matches = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  // An empty query is part of every text, so it matches all posts.
  return (posts.value ?? []).filter(
    (post) =>
      inCategory(post, selectedCategory.value) &&
      [post.title, post.excerpt, post.body, ...post.tags].some((text) =>
        text.toLowerCase().includes(query),
      ),
  )
})
const totalPages = computed(() => Math.ceil(matches.value.length / POSTS_PER_PAGE))
const visiblePosts = computed(() =>
  matches.value.slice((currentPage.value - 1) * POSTS_PER_PAGE, currentPage.value * POSTS_PER_PAGE),
)

watch([searchQuery, selectedCategory], () => {
  currentPage.value = 1
})

function goToPage(page: number) {
  currentPage.value = page
  glideTo(0)
}
</script>
