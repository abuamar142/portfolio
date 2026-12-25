<template>
  <PageShell id="dashboard" :title="$t('dashboard.title')" :lead="$t('dashboard.dek')">
      <div v-if="!isAuthenticated" class="panel mt-8 p-8 text-center">
        <p class="display-2 mb-2">{{ $t('dashboard.gateLogin') }}</p>
        <p class="text-ink-3 mb-4">{{ $t('dashboard.gateLoginDek') }}</p>
        <button class="btn btn-primary" @click="openAuth()">{{ $t('auth.signIn') }}</button>
      </div>

      <div v-else-if="!isOwner" class="panel mt-8 p-8 text-center" role="alert">
        <p class="display-2 mb-2">{{ $t('dashboard.denied') }}</p>
        <p class="text-ink-3">{{ $t('dashboard.deniedDek') }}</p>
      </div>

      <template v-else>
        <LoadingBlock v-if="loading" />

        <ErrorState
          v-else-if="loadError"
          variant="inline"
          class="mt-8"
          :message="$t('dashboard.loadFailed')"
        >
          <BaseButton class="mt-6" variant="outline" size="sm" @click="loadAll">
            {{ $t('errors.retry') }}
          </BaseButton>
        </ErrorState>

        <template v-else>
          <div class="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div class="panel p-6">
              <p class="label">{{ $t('quotes.title') }}</p>
              <p class="display-2">{{ quoteTotal }}</p>
            </div>
            <div class="panel p-6">
              <p class="label">{{ $t('links.title') }}</p>
              <p class="display-2">{{ linkTotal }}</p>
            </div>
            <div class="panel p-6">
              <p class="label">{{ $t('snippets.title') }}</p>
              <p class="display-2">{{ snippetTotal }}</p>
            </div>
            <div class="panel p-6">
              <p class="label">{{ $t('dashboard.achievements.title') }}</p>
              <p class="display-2">{{ achievements.length }}</p>
            </div>
          </div>

          <VisitStats />

          <PostsPanel news />

          <PostsPanel />

          <div class="mt-10 mb-4 flex items-center justify-between">
            <h2 class="display-2">{{ $t('quotes.title') }}</h2>
            <button class="btn btn-primary btn-sm" @click="showQuoteCreate = true">
              <Plus :size="16" /> {{ $t('quotes.addQuote') }}
            </button>
          </div>
          <div class="panel">
            <div
              v-for="q in recentQuotes"
              :key="q.id"
              class="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-base-300 p-4 first:border-t-0"
            >
              <div class="min-w-0 flex-1 max-sm:basis-full">
                <p class="font-medium sm:truncate">{{ q.content }}</p>
                <p class="text-ink-4 text-xs mt-1">
                  {{ q.author_name }} · {{ formatDateShort(q.created_at, locale) }}
                </p>
              </div>
              <div class="flex shrink-0 gap-1 max-sm:-ml-3.5">
                <button class="btn btn-ghost btn-sm" @click="editQuote(q)">{{ $t('dashboard.edit') }}</button>
                <button class="btn btn-ghost btn-sm text-error" @click="removeQuote(q)">{{ $t('dashboard.delete') }}</button>
              </div>
            </div>
            <p v-if="!recentQuotes.length" class="p-4 text-ink-4 text-sm">{{ $t('dashboard.empty') }}</p>
          </div>

          <div class="mt-10 mb-4 flex items-center justify-between">
            <h2 class="display-2">{{ $t('links.title') }}</h2>
            <button class="btn btn-primary btn-sm" @click="addLink">
              <Plus :size="16" /> {{ $t('links.addLink') }}
            </button>
          </div>
          <div class="panel">
            <div
              v-for="l in recentLinks"
              :key="l.id"
              class="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-base-300 p-4 first:border-t-0"
            >
              <div class="min-w-0 flex-1 max-sm:basis-full">
                <p class="font-medium sm:truncate">{{ l.title }}</p>
                <p class="text-ink-4 text-xs mt-1">{{ hostname(l.url) }} · {{ formatDateShort(l.created_at, locale) }}</p>
              </div>
              <div class="flex shrink-0 gap-1 max-sm:-ml-3.5">
                <button class="btn btn-ghost btn-sm" @click="editLink(l)">{{ $t('dashboard.edit') }}</button>
                <button class="btn btn-ghost btn-sm text-error" @click="removeLink(l)">{{ $t('dashboard.delete') }}</button>
              </div>
            </div>
            <p v-if="!recentLinks.length" class="p-4 text-ink-4 text-sm">{{ $t('dashboard.empty') }}</p>
          </div>

          <div class="mt-10 mb-4 flex items-center justify-between">
            <h2 class="display-2">{{ $t('snippets.title') }}</h2>
            <button class="btn btn-primary btn-sm" @click="addSnippet">
              <Plus :size="16" /> {{ $t('snippets.addSnippet') }}
            </button>
          </div>
          <div class="panel">
            <div
              v-for="s in recentSnippets"
              :key="s.id"
              class="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-base-300 p-4 first:border-t-0"
            >
              <div class="min-w-0 flex-1 max-sm:basis-full">
                <p class="font-medium sm:truncate">{{ s.title }}</p>
                <p class="text-ink-4 text-xs mt-1">{{ s.language }} · {{ formatDateShort(s.created_at, locale) }}</p>
              </div>
              <div class="flex shrink-0 gap-1 max-sm:-ml-3.5">
                <button class="btn btn-ghost btn-sm" @click="editSnippet(s)">{{ $t('dashboard.edit') }}</button>
                <button class="btn btn-ghost btn-sm text-error" @click="removeSnippet(s)">{{ $t('dashboard.delete') }}</button>
              </div>
            </div>
            <p v-if="!recentSnippets.length" class="p-4 text-ink-4 text-sm">{{ $t('dashboard.empty') }}</p>
          </div>

          <div class="mt-10 mb-4 flex items-center justify-between">
            <h2 class="display-2">{{ $t('dashboard.achievements.title') }}</h2>
            <button class="btn btn-primary btn-sm" @click="addAchievement">
              <Plus :size="16" /> {{ $t('dashboard.achievements.createTitle') }}
            </button>
          </div>
          <div class="panel">
            <div
              v-for="a in visibleAchievements"
              :key="a.id"
              class="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-base-300 p-4 first:border-t-0"
            >
              <div class="min-w-0 flex-1 max-sm:basis-full">
                <div class="flex items-center gap-2">
                  <p class="font-medium sm:truncate">{{ a.title }}</p>
                  <span v-if="a.file_key" class="badge badge-success badge-xs gap-1">
                    <FileText :size="10" />
                    {{ getFileExt(a.file_name) }}
                  </span>
                </div>
                <p class="text-ink-4 text-xs mt-1">
                  {{ $t(`achievements.categories.${a.type}`) }} · {{ a.organizer }} · {{ formatDateShort(a.date, locale) }}
                </p>
              </div>
              <div class="flex shrink-0 gap-1 max-sm:-ml-3.5">
                <button class="btn btn-ghost btn-sm" @click="editAchievement(a)">{{ $t('dashboard.edit') }}</button>
                <button class="btn btn-ghost btn-sm text-error" @click="removeAchievement(a)">{{ $t('dashboard.delete') }}</button>
              </div>
            </div>
            <p v-if="!achievements.length" class="p-4 text-ink-4 text-sm">{{ $t('dashboard.empty') }}</p>
          </div>
          <div v-if="achievements.length > MAX_ACHIEVEMENTS" class="mt-4 flex justify-center">
            <BaseButton variant="ghost" size="sm" class="min-h-11" @click="showAllAchievements = !showAllAchievements">
              {{ showAllAchievements ? $t('common.showLess') : $t('dashboard.showAll', { n: achievements.length }) }}
            </BaseButton>
          </div>

          <div class="mt-10 mb-4 flex items-center justify-between">
            <h2 class="display-2">{{ $t('feedback.title') }}</h2>
          </div>
          <div class="panel">
            <div v-if="feedbackLoading" class="p-4 text-ink-4 text-sm">
              <span class="loading loading-spinner loading-sm"></span>
            </div>
            <template v-else>
              <div
                v-for="fb in feedbackItems"
                :key="fb.id"
                class="flex flex-col gap-2 border-t border-base-300 p-4 first:border-t-0"
              >
                <div class="flex items-center gap-2">
                  <span
                    class="badge badge-sm"
                    :class="fb.status === 'new' ? 'badge-primary' : 'badge-ghost'"
                  >
                    {{ fb.status === 'new' ? $t('feedback.statusNew') : $t('feedback.statusRead') }}
                  </span>
                  <span class="text-ink-4 text-xs">{{ formatDateShort(fb.created_at, locale) }}</span>
                </div>
                <p class="whitespace-pre-wrap break-words font-medium">{{ fb.message }}</p>
                <div v-if="fb.contact" class="text-ink-3 text-sm">
                  <a
                    v-if="looksLikeEmail(fb.contact)"
                    :href="safeHref(`mailto:${fb.contact}`)"
                    class="link link-hover"
                  >{{ fb.contact }}</a>
                  <span v-else>{{ fb.contact }}</span>
                </div>
                <a
                  v-if="fb.page_url"
                  :href="safeHref(fb.page_url)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-ink-4 text-xs break-all hover:underline"
                >{{ fb.page_url }}</a>
                <div class="flex shrink-0 gap-1 max-sm:-ml-3.5">
                  <button
                    class="btn btn-ghost btn-sm"
                    @click="toggleFeedbackStatus(fb)"
                  >
                    {{ fb.status === 'new' ? $t('feedback.statusRead') : $t('feedback.statusNew') }}
                  </button>
                  <button
                    class="btn btn-ghost btn-sm text-error"
                    @click="removeFeedback(fb)"
                  >
                    {{ $t('dashboard.delete') }}
                  </button>
                </div>
              </div>
              <p v-if="!feedbackItems.length" class="p-4 text-ink-4 text-sm">{{ $t('feedback.empty') }}</p>
            </template>
          </div>
        </template>

        <!-- Outside the loading branches: a save reloads the page data, and an
             editor that is still open must keep its form. -->
        <QuoteFormModal
          :show="showQuoteCreate"
          @close="showQuoteCreate = false"
          @saved="loadAll"
        />
        <QuoteFormModal
          :show="showQuoteEdit"
          :quote="editingQuote"
          @close="showQuoteEdit = false"
          @saved="loadAll"
        />
        <LinkModal
          :show="showLinkEdit"
          :link="editingLink"
          @close="showLinkEdit = false"
          @saved="loadAll"
        />
        <SnippetFormModal
          :show="showSnippetEdit"
          :snippet="editingSnippet"
          @close="showSnippetEdit = false"
          @saved="loadAll"
        />
        <AchievementFormModal
          :show="showAchievementEdit"
          :achievement="editingAchievement"
          @close="showAchievementEdit = false"
          @saved="loadAll"
        />
      </template>
    <ConfirmModal
      :open="!!pendingDelete"
      :title="pendingDelete?.title || ''"
      :busy="deleting"
      @confirm="runDelete"
      @cancel="pendingDelete = null"
    />
  </PageShell>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { Plus, FileText } from 'lucide-vue-next'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'
import PageShell from '@/components/layout/PageShell.vue'
import LoadingBlock from '@/components/ui/LoadingBlock.vue'
import { safeHref } from '@/lib/safeHref'
import ErrorState from '@/components/ui/ErrorState.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import QuoteFormModal from '@/components/QuoteFormModal.vue'
import LinkModal from '@/components/LinkModal.vue'
import VisitStats from '@/components/VisitStats.vue'
import PostsPanel from '@/components/PostsPanel.vue'
import SnippetFormModal from '@/components/SnippetFormModal.vue'
import AchievementFormModal from '@/components/AchievementFormModal.vue'
import { fetchQuotes, deleteQuote } from '@/services/quote'
import { fetchLinks, deleteLink } from '@/services/link'
import { fetchSnippets, deleteSnippet } from '@/services/snippet'
import { fetchFeedback, updateFeedbackStatus, deleteFeedback } from '@/services/feedback'
import { fetchAchievements, deleteAchievement } from '@/services/achievement'
import type { Quote } from '@/types/quote'
import type { Link } from '@/types/link'
import type { Snippet } from '@/types/snippet'
import type { Feedback } from '@/types/feedback'
import type { Achievement } from '@/types/portfolio'
import { formatDateShort } from '@/lib/formatDate'

// Only decides what the UI shows: the write APIs check the owner themselves.
const OWNER_EMAIL = 'abuamar.albadawi@gmail.com'

const { t, locale } = useI18n()
const { user, isAuthenticated, openAuth } = useAuth()
const toast = useToast()

usePageSeo({
  title: computed(() => t('head.dashboard.title')),
  description: computed(() => t('head.dashboard.dek')),
  meta: [{ name: 'robots', content: 'noindex' }],
})

const isOwner = computed(() => isAuthenticated.value && user.value?.email === OWNER_EMAIL)

const loading = ref(true)
const loadError = ref(false)
const quoteTotal = ref(0)
const linkTotal = ref(0)
const snippetTotal = ref(0)
const recentQuotes = ref<Quote[]>([])
const recentLinks = ref<Link[]>([])
const recentSnippets = ref<Snippet[]>([])
const achievements = ref<Achievement[]>([])
const feedbackItems = ref<Feedback[]>([])
const feedbackLoading = ref(true)

const MAX_ACHIEVEMENTS = 10
const showAllAchievements = ref(false)
const visibleAchievements = computed(() =>
  showAllAchievements.value ? achievements.value : achievements.value.slice(0, MAX_ACHIEVEMENTS),
)

async function loadAll() {
  if (!isOwner.value) return
  // A reload after a save keeps the lists on screen, and with them the scroll
  // position; only the first load and a retry show the spinner.
  if (loadError.value) loading.value = true
  loadError.value = false
  try {
    const [q, l, s, achs] = await Promise.all([
      fetchQuotes({ limit: 100 }),
      fetchLinks({ limit: 5 }),
      fetchSnippets({ limit: 5 }),
      fetchAchievements(),
    ])
    quoteTotal.value = q.total || 0
    linkTotal.value = l.total || 0
    snippetTotal.value = s.total || 0
    // The API serves quotes in random order, so sort a wide page here. Links and
    // snippets already come newest first.
    recentQuotes.value = (q.quotes || [])
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
      .slice(0, 5)
    recentLinks.value = l.links || []
    recentSnippets.value = s.snippets || []
    achievements.value = achs.sort((a, b) =>
      b.date > a.date ? 1 : b.date < a.date ? -1 : a.order_index - b.order_index,
    )
  } catch {
    loadError.value = true
    toast.error(t('dashboard.loadFailed'))
  } finally {
    loading.value = false
  }
  // Separate, so a feedback failure does not block the rest of the dashboard.
  try {
    const fb = await fetchFeedback()
    feedbackItems.value = fb.feedback || []
  } catch {
    toast.error(t('feedback.loadFailed'))
  } finally {
    feedbackLoading.value = false
  }
}

watch(isOwner, (v) => { if (v) loadAll() }, { immediate: true })

const showQuoteCreate = ref(false)
const showQuoteEdit = ref(false)
const editingQuote = ref<Quote | null>(null)
function editQuote(q: Quote) {
  editingQuote.value = q
  showQuoteEdit.value = true
}

const showLinkEdit = ref(false)
const editingLink = ref<Link | null>(null)
function editLink(l: Link) {
  editingLink.value = l
  showLinkEdit.value = true
}

const showSnippetEdit = ref(false)
const editingSnippet = ref<Snippet | null>(null)
function editSnippet(s: Snippet) {
  editingSnippet.value = s
  showSnippetEdit.value = true
}

const showAchievementEdit = ref(false)
const editingAchievement = ref<Achievement | null>(null)
function editAchievement(a: Achievement) {
  editingAchievement.value = a
  showAchievementEdit.value = true
}

// These modals create when they have no item to edit.
function addLink() {
  editingLink.value = null
  showLinkEdit.value = true
}

function addSnippet() {
  editingSnippet.value = null
  showSnippetEdit.value = true
}

function addAchievement() {
  editingAchievement.value = null
  showAchievementEdit.value = true
}

// One dialog confirms every delete: the pending item carries its own action.
type PendingDelete = {
  title: string
  deleted: string
  failed: string
  run: () => Promise<void>
  refresh?: () => void
}

const pendingDelete = ref<PendingDelete | null>(null)
const deleting = ref(false)

async function runDelete() {
  const pending = pendingDelete.value
  if (!pending) return
  deleting.value = true
  try {
    await pending.run()
    toast.success(pending.deleted)
    if (pending.refresh) pending.refresh()
    else await loadAll()
  } catch {
    toast.error(pending.failed)
  } finally {
    pendingDelete.value = null
    deleting.value = false
  }
}

function removeQuote(q: Quote) {
  pendingDelete.value = {
    title: t('quotes.deleteConfirm'),
    deleted: t('quotes.deletedToast'),
    failed: t('quotes.deleteFailed'),
    run: () => deleteQuote(q.id),
  }
}

function removeLink(l: Link) {
  pendingDelete.value = {
    title: t('links.deleteConfirm'),
    deleted: t('links.deletedToast'),
    failed: t('links.deleteFailed'),
    run: () => deleteLink(l.id),
  }
}

function removeSnippet(s: Snippet) {
  pendingDelete.value = {
    title: t('snippets.confirmDelete'),
    deleted: t('snippets.deletedToast'),
    failed: t('snippets.deleteFailed'),
    run: () => deleteSnippet(s.id),
  }
}

function removeAchievement(a: Achievement) {
  pendingDelete.value = {
    title: t('dashboard.achievements.deleteConfirm'),
    deleted: t('dashboard.achievements.deletedToast'),
    failed: t('dashboard.achievements.deleteFailed'),
    run: () => deleteAchievement(a.id),
  }
}

async function toggleFeedbackStatus(fb: Feedback) {
  const next = fb.status === 'new' ? 'read' : 'new'
  try {
    await updateFeedbackStatus(fb.id, next)
    fb.status = next
    toast.success(next === 'read' ? t('feedback.toggleReadToast') : t('feedback.toggleNewToast'))
  } catch {
    toast.error(t('feedback.toggleFailed'))
  }
}

function removeFeedback(fb: Feedback) {
  pendingDelete.value = {
    title: t('feedback.deleteConfirm'),
    deleted: t('feedback.deletedToast'),
    failed: t('feedback.deleteFailed'),
    run: () => deleteFeedback(fb.id),
    refresh: () => {
      feedbackItems.value = feedbackItems.value.filter((f) => f.id !== fb.id)
    },
  }
}

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function hostname(url: string) {
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

function getFileExt(name: string | null | undefined): string {
  if (!name) return 'file'
  const dot = name.lastIndexOf('.')
  return dot > -1 ? name.slice(dot + 1).toUpperCase() : 'FILE'
}
</script>
