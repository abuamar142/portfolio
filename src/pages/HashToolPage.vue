<template>
  <PageShell id="hash" :title="$t('hashTool.title')" :lead="$t('hashTool.dek')">
    <div class="panel p-6 md:p-8">
      <div class="flex flex-col gap-8">
        <div>
          <label class="label" for="hash-input">
            <span class="label-text">{{ $t('hashTool.inputLabel') }}</span>
          </label>
          <textarea
            id="hash-input"
            v-model="input"
            rows="8"
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
            class="textarea textarea-bordered mt-2 w-full resize-y font-mono text-sm leading-relaxed"
            :placeholder="$t('hashTool.placeholder')"
            @input="onInput"
          />
        </div>

        <div class="flex flex-wrap items-center gap-3 border-t border-base-300 pt-6">
          <span class="label">{{ $t('hashTool.fileLabel') }}</span>
          <BaseButton variant="outline" size="sm" @click="pickFile">{{ $t('hashTool.chooseFile') }}</BaseButton>
          <span v-if="file" class="data text-sm text-ink-3">{{ file.name }}</span>
          <button
            v-if="file"
            type="button"
            class="link text-sm text-ink-3 hover:text-base-content"
            @click="clearFile"
          >
            {{ $t('hashTool.clearFile') }}
          </button>
          <input ref="fileEl" type="file" class="sr-only" @change="onFile" />
        </div>

        <!-- Files only: text is short enough to hash with every algorithm at once. -->
        <div v-if="file" class="flex flex-col gap-2">
          <span id="hash-algo" class="label">{{ $t('hashTool.algorithm') }}</span>
          <div role="group" aria-labelledby="hash-algo" class="flex">
            <button
              v-for="algo in HASH_ALGORITHMS"
              :key="algo"
              type="button"
              class="seg"
              :class="{ 'is-active': algorithm === algo }"
              :aria-pressed="algorithm === algo"
              @click="algorithm = algo"
            >
              {{ algo }}
            </button>
          </div>
        </div>

        <p v-if="!supported" class="data text-error" role="alert">{{ $t('hashTool.insecure') }}</p>
        <p v-else-if="error" class="data text-error" role="alert">{{ error }}</p>

        <div v-if="results.length" class="flex flex-col gap-3">
          <div class="flex items-baseline justify-between gap-4">
            <span class="label">{{ $t('hashTool.outputLabel') }}</span>
            <span class="data text-xs text-ink-4">
              {{ file
                ? $t('hashTool.fileSizes', { bytes: file.size })
                : $t('hashTool.textSizes', { bytes: bytes, chars: input.length }) }}
            </span>
          </div>
          <ul class="flex flex-col divide-y divide-base-300 border-y border-base-300">
            <li
              v-for="result in results"
              :key="result.algorithm"
              class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-3 md:grid-cols-[90px_minmax(0,1fr)_auto]"
            >
              <span class="label">{{ result.algorithm }}</span>
              <code class="min-w-0 break-all font-mono text-xs leading-relaxed text-base-content max-md:col-span-2 max-md:row-start-2">{{
                result.hex
              }}</code>
              <button
                type="button"
                class="btn btn-ghost btn-xs max-md:-my-2"
                :aria-label="$t('hashTool.copyAlgo', { algorithm: result.algorithm })"
                @click="copy(result.hex)"
              >
                {{ $t('hashTool.copy') }}
              </button>
            </li>
          </ul>
          <p class="data text-xs text-ink-4">{{ $t('hashTool.sha1Warn') }}</p>
        </div>
      </div>
    </div>
  </PageShell>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { useToast } from '@/composables/useToast'
import { HASH_ALGORITHMS, hashFile, hashText, hasWebCrypto, type HashAlgorithm } from '@/lib/hash'
import PageShell from '@/components/layout/PageShell.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { copyText } from '@/lib/clipboard'

const { t } = useI18n()
const toast = useToast()

const input = ref('')
const results = ref<{ algorithm: HashAlgorithm; hex: string }[]>([])
const algorithm = ref<HashAlgorithm>('SHA-256')
const error = ref('')
const file = shallowRef<File | null>(null)
const fileEl = ref<HTMLInputElement | null>(null)
const supported = ref(true)

const bytes = computed(() => new TextEncoder().encode(input.value).length)

onMounted(() => {
  supported.value = hasWebCrypto()
})

let latest = 0

async function run() {
  const id = ++latest
  error.value = ''
  try {
    let next: typeof results.value = []
    // One algorithm at a time for files: four passes would stall on a large one.
    if (file.value) next = [await hashFile(file.value, algorithm.value)]
    else if (input.value) {
      next = await Promise.all(HASH_ALGORITHMS.map((algo) => hashText(input.value, algo)))
    }
    // A slow digest must not overwrite the result of a newer input.
    if (id === latest) results.value = next
  } catch {
    if (id !== latest) return
    error.value = t('hashTool.failed')
    results.value = []
  }
}

watch(algorithm, run)

function onInput() {
  if (!file.value) void run()
}

function pickFile() {
  fileEl.value?.click()
}

function onFile(event: Event) {
  const picked = (event.target as HTMLInputElement).files?.[0]
  if (!picked) return
  file.value = picked
  results.value = []
  void run()
}

function clearFile() {
  file.value = null
  results.value = []
  if (fileEl.value) fileEl.value.value = ''
  void run()
}

async function copy(text: string) {
  if (await copyText(text)) toast.success(t('hashTool.copied'))
  else toast.error(t('hashTool.copyFailed'))
}

usePageSeo({
  title: computed(() => t('head.hashTool.title')),
  description: computed(() => t('head.hashTool.dek')),
  ogLabel: 'Tools',
  breadcrumbs: [{ name: t('navigation.explore'), path: '/explore' }],
})
</script>

<style scoped>
.seg {
  min-width: 5.5rem;
  border: 1px solid var(--color-base-300);
  background: var(--color-base-200);
  padding: 0.5rem 0.75rem;
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  color: var(--color-ink-3);
  cursor: pointer;
}

.seg + .seg {
  border-left: 0;
}

@media (max-width: 639px) {
  .seg {
    flex: 1;
    min-width: 0;
    padding-inline: 0.25rem;
    font-size: 0.75rem;
  }
}

.seg:hover {
  color: var(--color-base-content);
}

.seg.is-active {
  background: var(--color-base-content);
  color: var(--color-base-200);
}

.seg:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
</style>
