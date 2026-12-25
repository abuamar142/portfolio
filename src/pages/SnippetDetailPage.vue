<template>
  <section v-if="loading" class="page-top">
    <div class="wrap pb-20 md:pb-28">
      <LoadingBlock />
    </div>
  </section>

  <section v-else-if="notFound" class="page-top">
    <div class="wrap flex min-h-[60vh] flex-col items-center justify-center pb-20 text-center md:pb-28">
      <p class="label">{{ $t('snippets.title') }}</p>
      <h1 class="display-1 mt-6 text-base-content">404</h1>
      <p class="mt-6 max-w-[46ch] text-ink-2">{{ $t('snippets.notFoundBody') }}</p>
      <div class="mt-10">
        <router-link to="/snippets" class="btn btn-primary">
          {{ $t('snippets.title') }}
        </router-link>
      </div>
    </div>
  </section>

  <section v-else-if="error" class="page-top">
    <div class="wrap pb-20 md:pb-28">
      <ErrorState :message="error" @retry="loadSnippet" />
    </div>
  </section>

  <section v-else-if="snippet" class="page-top">
    <div class="wrap pb-20 md:pb-28">
      <router-link to="/snippets" class="label link link-hover mb-6 inline-flex items-center gap-1">
        <ArrowLeft :size="14" /> {{ $t('snippets.title') }}
      </router-link>

      <template v-if="editing">
        <div class="max-w-3xl">
          <label for="snippet-edit-title" class="label"><span class="label-text">{{ $t('snippets.titleLabel') }}</span></label>
          <input
            id="snippet-edit-title"
            v-model="editForm.title"
            class="input input-bordered w-full mb-4"
            :placeholder="$t('snippets.title')"
          />
          <label for="snippet-edit-language" class="label"><span class="label-text">{{ $t('snippets.language') }}</span></label>
          <input
            id="snippet-edit-language"
            v-model="editForm.language"
            class="input input-bordered w-full mb-4"
            autocomplete="off"
            spellcheck="false"
            :placeholder="$t('snippets.language')"
          />
          <label for="snippet-edit-description" class="label"><span class="label-text">{{ $t('snippets.description') }}</span></label>
          <textarea
            id="snippet-edit-description"
            v-model="editForm.description"
            class="textarea textarea-bordered w-full mb-4"
            rows="2"
            :placeholder="$t('snippets.description')"
          />
          <label for="snippet-edit-code" class="label"><span class="label-text">{{ $t('snippets.code') }}</span></label>
          <textarea
            id="snippet-edit-code"
            v-model="editForm.code"
            class="textarea textarea-bordered w-full font-mono text-sm mb-4"
            rows="12"
            autocomplete="off"
            autocapitalize="none"
            spellcheck="false"
            :placeholder="$t('snippets.code')"
          />
          <label for="snippet-edit-tags" class="label"><span class="label-text">{{ $t('snippets.tags') }}</span></label>
          <TagInput
            id="snippet-edit-tags"
            v-model="editForm.tags"
            :max="20"
            class="mb-4"
            :placeholder="$t('snippets.tagsPlaceholder')"
          />
          <div class="flex items-center gap-3">
            <button @click="saveEdit" class="btn btn-primary btn-sm" :disabled="saving">
              {{ $t('snippets.save') }}
            </button>
            <button @click="editing = false" class="btn btn-ghost btn-sm">
              {{ $t('snippets.cancel') }}
            </button>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="max-w-3xl">
          <div class="flex items-start justify-between gap-4 mb-4">
            <h1 class="display-2 text-base-content">{{ snippet.title }}</h1>
            <div class="flex items-center gap-2 shrink-0">
              <ShareButton :id="snippet.id" :content="snippet.title" :author="$t('snippets.title')" path="/snippets" />
              <template v-if="isAuthenticated">
                <button @click="startEdit" class="btn btn-ghost btn-sm btn-circle" :title="$t('snippets.edit')">
                  <Pencil :size="16" />
                </button>
                <button @click="showDeleteConfirm = true" class="btn btn-ghost btn-sm btn-circle text-error" :title="$t('snippets.delete')">
                  <Trash2 :size="16" />
                </button>
              </template>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3 mb-6 text-ink-3 text-sm">
            <TagChip v-for="tag in snippet.tags" :key="tag" :tag="tag" />
            <span class="ml-auto text-ink-4 text-xs">{{ $t('snippets.created') }}: {{ formatDateShort(snippet.created_at, locale) }}</span>
            <span v-if="snippet.updated_at !== snippet.created_at" class="text-ink-4 text-xs">{{ $t('snippets.updated') }}: {{ formatDateShort(snippet.updated_at, locale) }}</span>
          </div>

          <p v-if="snippet.description" class="text-ink-2 mb-6 whitespace-pre-wrap">{{ snippet.description }}</p>

          <div class="panel">
            <div class="flex items-center justify-between gap-4 border-b border-base-300 pl-4">
              <span class="data text-xs">{{ snippet.language }}</span>
              <button type="button" class="btn btn-ghost btn-sm min-h-11" @click="copyCode">
                <ClipboardCheck v-if="codeCopied" :size="14" aria-hidden="true" />
                <Clipboard v-else :size="14" aria-hidden="true" />
                {{ codeCopied ? $t('snippets.copied') : $t('snippets.copy') }}
              </button>
            </div>
            <div
              v-if="highlightedCode"
              class="text-sm [&_pre]:overflow-x-auto [&_pre]:p-4"
              v-html="highlightedCode"
            ></div>
            <pre v-else class="overflow-x-auto p-4 text-sm"><code>{{ snippet.code }}</code></pre>
          </div>
        </div>
      </template>
    </div>
  </section>
  <ConfirmModal
    :open="showDeleteConfirm"
    :title="$t('snippets.confirmDelete')"
    :busy="deleting"
    @confirm="runDelete"
    @cancel="showDeleteConfirm = false"
  />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { SITE_URL } from '@/site'
import TagChip from '@/components/ui/TagChip.vue'
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Clipboard,
  ClipboardCheck,
} from 'lucide-vue-next'
import { useAuth } from '@/composables/useAuth'
import { useTheme } from '@/composables/useTheme'
import { useToast } from '@/composables/useToast'
import {
  fetchSnippetById,
  updateSnippet,
  deleteSnippet,
} from '@/services/snippet'
import { highlight } from '@/lib/shiki'
import { formatDateShort } from '@/lib/formatDate'
import TagInput from '@/components/ui/TagInput.vue'
import LoadingBlock from '@/components/ui/LoadingBlock.vue'
import type { Snippet } from '@/types/snippet'
import ShareButton from '@/components/ShareButton.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import { copyText } from '@/lib/clipboard'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const { isAuthenticated } = useAuth()
const { isDark } = useTheme()
const toast = useToast()

const snippet = ref<Snippet | null>(null)
const loading = ref(true)
const notFound = ref(false)
const error = ref('')
const highlightedCode = ref('')
const codeCopied = ref(false)

const editing = ref(false)
const saving = ref(false)
const editForm = ref({
  title: '',
  language: '',
  code: '',
  description: '',
  tags: [] as string[],
})

usePageSeo({
  title: computed(() => snippet.value?.title || t('snippets.title')),
  description: computed(() => snippet.value?.description || t('snippets.dek')),
  ogImage: computed(() => `${SITE_URL}/api/og/snippet/${route.params.id}`),
  // An unknown id is still served with HTTP 200, so the page adds noindex itself.
  // Only a 404 sets notFound: an API outage must not deindex a real snippet.
  meta: computed(() =>
    notFound.value ? [{ name: 'robots', content: 'noindex,nofollow' }] : [],
  ),
})

async function loadSnippet() {
  const id = route.params.id as string
  snippet.value = null
  editing.value = false
  loading.value = true
  notFound.value = false
  error.value = ''
  try {
    const data = await fetchSnippetById(id)
    if (id !== route.params.id) return
    snippet.value = data
    await renderCode()
  } catch (e: unknown) {
    if (id !== route.params.id) return
    if ((e as { response?: { status?: number } }).response?.status === 404) {
      notFound.value = true
    } else {
      error.value = t('snippets.loadFailed')
    }
  } finally {
    if (id === route.params.id) loading.value = false
  }
}

async function renderCode() {
  highlightedCode.value = ''
  const current = snippet.value
  if (!current) return
  const html = await highlight(current.code, current.language, isDark.value)
  if (snippet.value === current) highlightedCode.value = html
}

watch(isDark, renderCode)

async function copyCode() {
  if (!snippet.value) return
  if (!(await copyText(snippet.value.code))) return
  codeCopied.value = true
  setTimeout(() => { codeCopied.value = false }, 2000)
}

function startEdit() {
  if (!snippet.value) return
  editForm.value = {
    title: snippet.value.title,
    language: snippet.value.language,
    code: snippet.value.code,
    description: snippet.value.description || '',
    tags: [...(snippet.value.tags || [])],
  }
  editing.value = true
}

async function saveEdit() {
  if (!snippet.value) return
  saving.value = true
  try {
    const updated = await updateSnippet(snippet.value.id, editForm.value)
    toast.success(t('snippets.updatedToast'))
    // The reader may have opened another snippet while this one was saving.
    if (updated.id !== route.params.id) return
    snippet.value = updated
    editing.value = false
    await renderCode()
  } catch {
    toast.error(t('snippets.updateFailed'))
  } finally {
    saving.value = false
  }
}

const showDeleteConfirm = ref(false)
const deleting = ref(false)

async function runDelete() {
  if (!snippet.value) return
  deleting.value = true
  try {
    await deleteSnippet(snippet.value.id)
    toast.success(t('snippets.deletedToast'))
    showDeleteConfirm.value = false
    router.push('/snippets')
  } catch {
    toast.error(t('snippets.deleteFailed'))
  } finally {
    deleting.value = false
  }
}

onMounted(loadSnippet)
// The palette can go from one snippet to another, which reuses this component.
// The id is gone once the reader leaves for a different page.
watch(
  () => route.params.id,
  (id) => {
    if (id) void loadSnippet()
  },
)
</script>
