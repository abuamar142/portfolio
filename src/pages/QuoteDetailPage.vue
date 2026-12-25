<template>
  <section id="quote-detail" class="page-top">
    <div class="wrap pb-20 md:pb-28">
      <h1 class="sr-only">{{ $t('quotes.title') }}</h1>

      <router-link
        to="/quotes"
        class="inline-flex min-h-11 items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-3 transition-colors hover:text-base-content"
      >
        <ArrowLeft class="size-4" aria-hidden="true" />
        {{ $t('quotes.backToList') }}
      </router-link>

      <div v-if="loading" class="mt-12 max-w-xl animate-pulse" role="status">
        <div class="h-4 w-1/3 bg-hairline-light"></div>
        <div class="mt-6 h-12 w-3/4 bg-hairline-light"></div>
        <div class="mt-4 h-12 w-1/2 bg-hairline-light"></div>
        <div class="mt-8 h-4 w-1/4 bg-hairline-light"></div>
      </div>

      <ErrorState
        v-else-if="error"
        variant="inline"
        class="mt-12 max-w-xl"
        :message="error"
      >
        <BaseButton class="mt-6" variant="outline" size="sm" @click="loadQuote">
          {{ $t('errors.retry') }}
        </BaseButton>
      </ErrorState>

      <article v-else-if="quote" class="mt-12 max-w-xl">
        <blockquote
          class="relative border-l-2 border-primary/40 pl-6 py-2"
        >
          <p class="text-2xl md:text-3xl italic leading-relaxed text-base-content font-serif">
            &ldquo;{{ quote.content }}&rdquo;
          </p>
        </blockquote>

        <p class="mt-6 font-mono text-sm text-ink-3">{{ author }}</p>

        <p v-if="quote.source" class="mt-2 font-mono text-xs text-ink-4">
          {{ quote.source }}
        </p>

        <div v-if="quote.tags?.length" class="flex flex-wrap gap-2 mt-6">
          <TagChip v-for="tag in quote.tags" :key="tag" :tag="tag" />
        </div>

        <div class="mt-8 flex items-center justify-between border-t border-base-300 pt-6">
          <time :datetime="quote.created_at" class="font-mono text-[11px] uppercase tracking-wider text-ink-4">
            {{ formatDateLong(quote.created_at, locale) }}
          </time>
          <ShareButton :id="quote.id" :content="quote.content" :author="author" />
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import TagChip from '@/components/ui/TagChip.vue'
import { useHead } from '@unhead/vue'
import { SITE_URL } from '@/site'
import { ArrowLeft } from 'lucide-vue-next'
import { fetchQuoteById } from '@/services/quote'
import type { Quote } from '@/types/quote'
import { formatDateLong } from '@/lib/formatDate'
import ShareButton from '@/components/ShareButton.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'

const route = useRoute()
const { t, locale } = useI18n()
const quote = ref<Quote | null>(null)
const loading = ref(true)
const error = ref('')
// An unknown id is still served with HTTP 200, so the page adds noindex itself.
// Only a 404 may set this: an API outage must not deindex a real quote.
const notFound = ref(false)

const author = computed(() =>
  quote.value?.is_anonymous
    ? t('quotes.anonymous')
    : quote.value?.author_name || t('quotes.unknown'),
)

useHead({
  title: computed(() => {
    if (!quote.value) return t('quotes.title')
    const content = quote.value.content
    const head = content.length > 60 ? `${content.slice(0, 60)}…` : content
    return `${head}: ${t('quotes.title')}`
  }),
  meta: computed(() => {
    const q = quote.value
    if (!q) {
      return notFound.value ? [{ name: 'robots', content: 'noindex,nofollow' }] : []
    }
    const excerpt = q.content.length > 160 ? `${q.content.slice(0, 157)}…` : q.content
    return [
      { name: 'description', content: excerpt },
      { property: 'og:title', content: `${excerpt.slice(0, 80)} (${author.value})` },
      { property: 'og:description', content: excerpt },
      { property: 'og:type', content: 'article' },
      { property: 'og:image', content: `${SITE_URL}/api/og/quote/${q.id}` },
    ]
  }),
})

async function loadQuote() {
  const id = route.params.id as string
  quote.value = null
  loading.value = true
  error.value = ''
  notFound.value = false
  try {
    const data = await fetchQuoteById(id)
    if (id === route.params.id) quote.value = data
  } catch (e: unknown) {
    if (id !== route.params.id) return
    if ((e as { response?: { status?: number } }).response?.status === 404) {
      notFound.value = true
      error.value = t('quotes.notFound')
    } else {
      error.value = t('quotes.loadFailed')
    }
  } finally {
    if (id === route.params.id) loading.value = false
  }
}

onMounted(loadQuote)
// The palette can go from one quote to another, which reuses this component.
// The id is gone once the reader leaves for a different page.
watch(
  () => route.params.id,
  (id) => {
    if (id) void loadQuote()
  },
)
</script>
