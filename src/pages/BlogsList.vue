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
        <PostRow
          v-for="post in visiblePosts"
          :key="post.slug"
          :post="post"
          :minutes="readingTime(post.body)"
          level="h2"
        />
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

      <!-- Search engines do not press the buttons above; these links lead them to every post. -->
      <details v-if="posts && totalPages > 1" class="panel mt-12 px-4 py-2">
        <summary class="cursor-pointer py-2 font-mono text-[11px] uppercase tracking-wider text-ink-3">
          {{ $t('blog.allTitles') }} ({{ posts.length }})
        </summary>
        <ul class="pb-2">
          <li v-for="post in posts" :key="post.slug">
            <router-link
              :to="postPath(post, $i18n.locale)"
              class="block py-2 text-sm leading-relaxed text-ink-2 hover:text-primary"
            >
              {{ post.title }}
            </router-link>
          </li>
        </ul>
      </details>
  </PageShell>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useHead } from '@unhead/vue'
import PostRow from '@/components/PostRow.vue'
import { ArrowLeft, ArrowRight } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { localize } from '@/lib/localize'
import { usePageSeo } from '@/composables/usePageSeo'
import { usePosts } from '@/composables/usePosts'
import { useQueryStringRef, useQueryNumberRef } from '@/composables/useQueryRef'
import { readingTime } from '@/lib/markdown'
import { postPath } from '@/lib/postPath'
import type { Post } from '@/types/post'
import { glideTo } from '@/motion/smoothScroll'
import PageShell from '@/components/layout/PageShell.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import SearchInput from '@/components/ui/SearchInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import LoadingBlock from '@/components/ui/LoadingBlock.vue'

const { locale, t } = useI18n()

usePageSeo({
  title: computed(() => t('head.blog.title')),
  description: computed(() => t('head.blog.dek')),
})
useHead({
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

const searchQuery = useQueryStringRef<string>('q', '')
const selectedCategory = useQueryStringRef<string>('category', '')
const currentPage = useQueryNumberRef('page', 1)

const POSTS_PER_PAGE = 6
const { posts: loaded, status, refresh } = usePosts()
const posts = computed(() => loaded.value?.map((post) => localize(post, locale.value)))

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
