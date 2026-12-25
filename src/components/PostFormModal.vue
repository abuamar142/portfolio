<template>
  <BaseModal
    :open="show"
    :close-label="$t('common.close')"
    labelled-by="post-form-title"
    box-class="max-w-4xl"
    initial-focus="#post-title"
    @close="$emit('close')"
  >
    <h2 id="post-form-title" class="mb-4 text-lg font-bold">
      {{ post ? $t('dashboard.posts.editTitle') : $t('dashboard.posts.createTitle') }}
    </h2>

    <div
      v-if="restored"
      class="mb-4 flex flex-wrap items-center justify-between gap-2 border border-base-300 px-4 py-2 text-sm"
      role="status"
    >
      {{ $t('dashboard.posts.restored') }}
      <button type="button" class="btn btn-ghost btn-sm" @click="discard">
        {{ $t('dashboard.posts.discard') }}
      </button>
    </div>

    <form class="space-y-3" @submit.prevent="handleSubmit">
      <div>
        <label for="post-title" class="label">{{ $t('dashboard.posts.titleLabel') }}</label>
        <input
          id="post-title"
          v-model="form.title"
          type="text"
          required
          maxlength="200"
          autocomplete="off"
          class="input input-bordered w-full"
          @input="suggestSlug"
        />
      </div>

      <div class="grid gap-3 sm:grid-cols-[1fr_auto]">
        <!-- A news digest has no address and no English version of its own. -->
        <div v-if="post?.kind !== 'news'">
          <label for="post-slug" class="label">{{ $t('dashboard.posts.slug') }}</label>
          <input
            id="post-slug"
            v-model="form.slug"
            type="text"
            required
            maxlength="100"
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            :title="$t('dashboard.posts.slugHint')"
            autocomplete="off"
            autocapitalize="none"
            spellcheck="false"
            :disabled="post?.published"
            class="input input-bordered w-full font-mono text-sm"
          />
        </div>
        <div>
          <label for="post-date" class="label">{{ $t('dashboard.posts.date') }}</label>
          <input
            id="post-date"
            v-model="form.date"
            type="date"
            required
            class="input input-bordered w-full"
          />
        </div>
      </div>

      <div>
        <label for="post-excerpt" class="label">{{ $t('dashboard.posts.excerpt') }}</label>
        <textarea
          id="post-excerpt"
          v-model="form.excerpt"
          rows="2"
          maxlength="500"
          class="textarea textarea-bordered w-full resize-y"
        />
      </div>

      <div>
        <label for="post-tags" class="label">{{ $t('snippets.tags') }}</label>
        <TagInput
          id="post-tags"
          v-model="form.tags"
          :max="10"
          :placeholder="$t('snippets.tagsPlaceholder')"
        />
      </div>

      <div>
        <div class="flex items-end justify-between gap-2">
          <label for="post-body" class="label">{{ $t('dashboard.posts.body') }}</label>
          <div class="flex">
            <button
              v-if="!previewing"
              type="button"
              class="btn btn-ghost btn-sm"
              :disabled="uploading"
              @click="fileInput?.click()"
            >
              {{ uploading ? $t('dashboard.posts.uploading') : $t('dashboard.posts.addImage') }}
            </button>
            <button
              type="button"
              class="btn btn-ghost btn-sm"
              :aria-pressed="previewing"
              @click="previewing = !previewing"
            >
              {{ previewing ? $t('dashboard.posts.write') : $t('dashboard.posts.preview') }}
            </button>
          </div>
          <input
            ref="fileInput"
            type="file"
            :accept="IMAGE_TYPES.join()"
            class="hidden"
            @change="pickImage"
          />
        </div>
        <!-- Hidden, not removed: it keeps its undo history and its height. -->
        <textarea
          v-show="!previewing"
          id="post-body"
          ref="bodyInput"
          v-model="form.body"
          rows="18"
          class="textarea textarea-bordered w-full resize-y font-mono text-sm"
          @paste="takeImage($event, $event.clipboardData)"
          @drop="takeImage($event, $event.dataTransfer)"
          @dragover="allowFileDrop"
        />
        <p v-if="!previewing" class="mt-1 text-xs text-ink-3">{{ $t('dashboard.posts.imageHint') }}</p>
        <div
          v-if="previewing"
          class="blog-content min-h-60 border border-base-300 p-4 sm:p-6"
          v-html="renderMarkdown(form.body)"
        ></div>
      </div>

      <details
        v-if="post?.kind !== 'news'"
        class="border border-base-300 px-4 py-2"
        :open="!!post?.en?.title"
      >
        <summary class="cursor-pointer py-1.5 text-sm">{{ $t('dashboard.posts.english') }}</summary>
        <p class="mt-1 text-xs text-ink-3">{{ $t('dashboard.posts.englishHint') }}</p>
        <div class="mt-3 space-y-3 pb-2">
          <div>
            <label for="post-en-title" class="label">{{ $t('dashboard.posts.titleLabel') }}</label>
            <input
              id="post-en-title"
              v-model="form.en.title"
              type="text"
              maxlength="200"
              autocomplete="off"
              lang="en"
              class="input input-bordered w-full"
            />
          </div>
          <div>
            <label for="post-en-excerpt" class="label">{{ $t('dashboard.posts.excerpt') }}</label>
            <textarea
              id="post-en-excerpt"
              v-model="form.en.excerpt"
              rows="2"
              maxlength="500"
              lang="en"
              class="textarea textarea-bordered w-full resize-y"
            />
          </div>
          <div>
            <label for="post-en-body" class="label">{{ $t('dashboard.posts.body') }}</label>
            <textarea
              id="post-en-body"
              v-model="form.en.body"
              rows="14"
              lang="en"
              class="textarea textarea-bordered w-full resize-y font-mono text-sm"
            />
          </div>
        </div>
      </details>

      <p v-if="halfEnglish" class="text-sm text-error" role="alert">
        {{ $t('dashboard.posts.englishIncomplete') }}
      </p>

      <label class="flex min-h-11 cursor-pointer items-center gap-3">
        <input v-model="form.published" type="checkbox" class="checkbox checkbox-primary" />
        <span>
          {{ $t('dashboard.posts.publish') }}
          <span class="block text-xs text-ink-3">{{ $t('dashboard.posts.publishHint') }}</span>
        </span>
      </label>

      <p v-if="error" class="text-sm text-error" role="alert">{{ error }}</p>

      <BaseButton
        type="submit"
        variant="primary"
        full-width
        :loading="saving"
        :loading-label="$t('snippets.saving')"
        :disabled="uploading || halfEnglish || !form.title.trim() || !form.slug || !form.date || !form.body.trim()"
      >
        {{ form.published ? $t('dashboard.posts.save') : $t('dashboard.posts.saveDraft') }}
      </BaseButton>
    </form>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { isAxiosError } from 'axios'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import TagInput from '@/components/ui/TagInput.vue'
import { useToast } from '@/composables/useToast'
import { createPost, updatePost, uploadPostImage } from '@/services/post'
import { localDay } from '@/lib/formatDate'
import { renderMarkdown } from '@/lib/markdown'
import { shrinkImage } from '@/lib/shrinkImage'
import { slugifyHeading } from '@/lib/toc'
import type { Post, PostInput, PostText } from '@/types/post'

const props = defineProps<{ show: boolean; post: Post | null }>()
const emit = defineEmits<{ close: []; saved: [] }>()

const { t } = useI18n()
const toast = useToast()

type PostForm = PostInput & { en: PostText }

const form = reactive<PostForm>(stored())
/** An English page needs both; a summary alone is not a version either. */
const halfEnglish = computed(() => {
  const { title, excerpt, body } = form.en
  return !!(title + excerpt + body).trim() && !(title.trim() && body.trim())
})
const previewing = ref(false)
const saving = ref(false)
const error = ref('')
/** The form shows text that was typed earlier and never saved. */
const restored = ref(false)

/** The post as the service has it, or an empty one. */
function stored(): PostForm {
  const { slug = '', title = '', excerpt = '', body = '', tags = [], published = false } =
    props.post ?? {}
  const en = { title: '', excerpt: '', body: '', ...props.post?.en }
  return { slug, title, excerpt, body, tags, date: props.post?.date ?? localDay(), published, en }
}

// An article takes long to write, and closing the dialog or losing the
// connection must not lose it: unsaved text stays in this browser.
const backupKey = () => `post-draft:${props.post?.id ?? 'new'}`

function readBackup(): PostForm | null {
  try {
    return JSON.parse(localStorage.getItem(backupKey()) ?? 'null')
  } catch {
    return null
  }
}

function writeBackup() {
  try {
    if (JSON.stringify(form) === JSON.stringify(stored())) localStorage.removeItem(backupKey())
    else localStorage.setItem(backupKey(), JSON.stringify(form))
  } catch {
    // Storage can be blocked or full; saving still works.
  }
}

function discard() {
  Object.assign(form, stored())
  restored.value = false
}

watch(
  () => props.show,
  (isOpen) => {
    if (!isOpen) return
    const backup = readBackup()
    Object.assign(form, stored(), backup)
    restored.value = !!backup
    previewing.value = false
    error.value = ''
  },
)

watch(form, () => {
  if (props.show) writeBackup()
})

/** The address follows the title until it is edited or the post exists. */
let suggested = ''
function suggestSlug() {
  if (props.post || (form.slug && form.slug !== suggested)) return
  form.slug = suggested = slugifyHeading(form.title)
}

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp']
const fileInput = ref<HTMLInputElement | null>(null)
const bodyInput = ref<HTMLTextAreaElement | null>(null)
const uploading = ref(false)

function pickImage() {
  const input = fileInput.value!
  if (input.files?.[0]) void addImage(input.files[0])
  input.value = '' // The same file can be picked again.
}

/** An image that was pasted or dropped; text is left to the browser. */
function takeImage(event: Event, data: DataTransfer | null) {
  const image = [...(data?.files ?? [])].find((file) => IMAGE_TYPES.includes(file.type))
  if (!image) return
  event.preventDefault()
  void addImage(image)
}

/** Without this the browser opens a dropped file instead. */
function allowFileDrop(event: DragEvent) {
  if (event.dataTransfer?.types.includes('Files')) event.preventDefault()
}

async function addImage(file: File) {
  if (uploading.value) return
  uploading.value = true
  try {
    insertImage(await uploadPostImage(await shrinkImage(file)))
  } catch {
    toast.error(t('dashboard.posts.uploadFailed'))
  } finally {
    uploading.value = false
  }
}

/** At the cursor, which then stands on a new line, ready for the next image. */
function insertImage(url: string) {
  const input = bodyInput.value
  if (!input) return
  const markdown = `![${t('dashboard.posts.imageDescription')}](${url})\n\n`
  input.setRangeText(markdown, input.selectionStart, input.selectionEnd, 'end')
  form.body = input.value
}

async function handleSubmit() {
  saving.value = true
  error.value = ''
  const key = backupKey()
  try {
    if (props.post) await updatePost(props.post.id, form)
    else await createPost(form)
    localStorage.removeItem(key)
    toast.success(form.published ? t('dashboard.posts.publishedToast') : t('dashboard.posts.draftToast'))
    emit('saved')
    emit('close')
  } catch (e: unknown) {
    const response = isAxiosError(e) ? e.response : undefined
    error.value =
      response?.status === 409
        ? t('dashboard.posts.slugTaken')
        : response?.data?.message || t('dashboard.posts.saveFailed')
  } finally {
    saving.value = false
  }
}
</script>
