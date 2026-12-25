<template>
  <PageShell id="quotes" :title="$t('quotes.title')" :lead="$t('quotes.dek')">
      <div class="mb-8 flex flex-wrap items-center gap-x-3 gap-y-4">
        <div class="min-w-0 flex-1 basis-56">
          <SearchInput
            v-model="search"
            :placeholder="$t('quotes.searchPlaceholder')"
            @update:model-value="debouncedFetch"
          />
        </div>
        <div class="flex shrink-0 items-center gap-3">
          <button v-if="isAuthenticated" @click="showCreate = true" class="btn btn-primary">
            <Plus :size="16" /> {{ $t('quotes.addQuote') }}
          </button>
          <AuthControls />
        </div>
      </div>

      <div class="mb-8 flex flex-wrap items-center justify-between gap-3 border-t border-hairline-light pt-4">
        <TagFilter
          v-model="selectedTag"
          :tags="tags"
          :all-label="$t('quotes.all')"
          @update:model-value="restart"
        />
        <div class="flex items-center gap-2 md:ml-auto">
          <span class="label">{{ $t('quotes.sort') }}</span>
          <button type="button" :class="['chip', { 'chip-accent': sort === 'random' }]" :aria-pressed="sort === 'random'" @click="sort === 'random' ? restart() : (sort = 'random')">{{ $t('quotes.random') }}</button>
          <button type="button" :class="['chip', { 'chip-accent': sort === 'latest' }]" :aria-pressed="sort === 'latest'" @click="sort = 'latest'">{{ $t('quotes.latest') }}</button>
        </div>
      </div>

      <LoadingBlock v-if="loading" />

      <ErrorState
        v-else-if="error"
        variant="inline"
        class="mt-2"
        :message="$t('quotes.loadFailed')"
      >
        <BaseButton class="mt-6" variant="outline" size="sm" @click="fetchQuotesData">
          {{ $t('errors.retry') }}
        </BaseButton>
      </ErrorState>

      <EmptyState
        v-else-if="quotes.length === 0"
        :icon="FileEdit"
        :title="$t('quotes.emptyTitle')"
        :dek="$t('quotes.emptyDek')"
      >
        <button @click="isAuthenticated ? (showCreate = true) : openAuth(() => (showCreate = true))" class="btn btn-primary">
          {{ $t('quotes.addQuote') }}
        </button>
      </EmptyState>

      <div v-else class="columns-1 sm:columns-2 lg:columns-3 gap-4">
        <QuoteCard
          v-for="quote in quotes"
          :key="quote.id"
          :quote="quote"
          @open="openQuote"
          @edit="startEdit"
          @delete="pendingDelete = $event"
        />
      </div>

      <div v-if="totalPages > 1" class="flex justify-center gap-2 mt-8">
        <button @click="prevPage" :disabled="page <= 1" class="btn btn-sm btn-ghost">{{ $t('quotes.prev') }}</button>
        <span class="btn btn-sm btn-ghost no-animation">{{ page }} / {{ totalPages }}</span>
        <button @click="nextPage" :disabled="page >= totalPages" class="btn btn-sm btn-ghost">{{ $t('quotes.next') }}</button>
      </div>

    <QuoteFormModal :show="showCreate" @close="showCreate = false" @saved="restart(); loadTags()" />
    <QuoteFormModal :show="showEdit" :quote="editingQuote" @close="showEdit = false" @saved="fetchQuotesData(); loadTags()" />
    <QuoteModal :show="showModal" :quote="selectedQuote" @close="showModal = false" />
    <ConfirmModal
      :open="!!pendingDelete"
      :title="$t('quotes.deleteConfirm')"
      :busy="deleting"
      @confirm="runDelete"
      @cancel="pendingDelete = null"
    />
  </PageShell>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { FileEdit, Plus } from 'lucide-vue-next'
import { useAuth } from '@/composables/useAuth'
import { useQueryStringRef } from '@/composables/useQueryRef'
import { useToast } from '@/composables/useToast'
import { fetchQuotes, fetchTags, deleteQuote } from '@/services/quote'
import type { Quote, TagResponse } from '@/types/quote'
import QuoteCard from '@/components/QuoteCard.vue'
import TagFilter from '@/components/TagFilter.vue'
import QuoteModal from '@/components/QuoteModal.vue'
import QuoteFormModal from '@/components/QuoteFormModal.vue'
import AuthControls from '@/components/AuthControls.vue'
import PageShell from '@/components/layout/PageShell.vue'
import SearchInput from '@/components/ui/SearchInput.vue'
import LoadingBlock from '@/components/ui/LoadingBlock.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useCrudList } from '@/composables/useCrudList'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'

const { t } = useI18n()

usePageSeo({
  title: computed(() => t('head.quotes.title')),
  description: computed(() => t('head.quotes.dek')),
  ogLabel: 'Quotes',
  breadcrumbs: [{ name: t('navigation.explore'), path: '/explore' }],
})

const { isAuthenticated, openAuth } = useAuth()
const toast = useToast()

const tags = ref<TagResponse[]>([])
const sort = useQueryStringRef<'random' | 'latest'>('sort', 'random')

const {
  items: quotes,
  loading,
  error,
  totalPages,
  search,
  selectedTag,
  page,
  fetchItems: fetchQuotesData,
  debouncedFetch,
  restart,
  prevPage,
  nextPage,
} = useCrudList<Quote>({
  limit: 30,
  fetch: async (params) => {
    if (sort.value === 'random') {
      const { quotes, total } = await fetchQuotes(params)
      return { items: quotes || [], total }
    }
    // The API only serves a random order, so "latest" sorts one wide page here.
    const { quotes, total } = await fetchQuotes({ ...params, page: 1, limit: 100 })
    const start = (params.page - 1) * params.limit
    return {
      items: (quotes || [])
        .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        .slice(start, start + params.limit),
      total,
    }
  },
})

// Also covers a link to plain /quotes while the page is sorted.
watch(sort, restart)

const showCreate = ref(false)
const showEdit = ref(false)
const showModal = ref(false)
const selectedQuote = ref<Quote | null>(null)
const editingQuote = ref<Quote | null>(null)

async function loadTags() {
  try {
    tags.value = await fetchTags()
  } catch { /* ignore */ }
}

function openQuote(quote: Quote) {
  selectedQuote.value = quote
  showModal.value = true
}

function startEdit(quote: Quote) {
  editingQuote.value = quote
  showEdit.value = true
}

const pendingDelete = ref<Quote | null>(null)
const deleting = ref(false)

async function runDelete() {
  const quote = pendingDelete.value
  if (!quote) return
  deleting.value = true
  try {
    await deleteQuote(quote.id)
    toast.success(t('quotes.deletedToast'))
    pendingDelete.value = null
    await fetchQuotesData()
    await loadTags()
  } catch {
    toast.error(t('quotes.deleteFailed'))
  } finally {
    deleting.value = false
  }
}

onMounted(loadTags)
</script>
