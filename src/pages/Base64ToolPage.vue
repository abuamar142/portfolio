<template>
  <PageShell id="base64" :title="$t('base64Tool.title')" :lead="$t('base64Tool.dek')">
    <div class="panel p-6 md:p-8">
      <div class="flex flex-col gap-8">
        <div class="flex flex-wrap items-end gap-x-8 gap-y-5">
          <div class="flex flex-col gap-2">
            <span id="b64-mode" class="label">{{ $t('base64Tool.mode') }}</span>
            <div role="group" aria-labelledby="b64-mode" class="flex">
              <button
                v-for="m in modes"
                :key="m.value"
                type="button"
                class="seg"
                :class="{ 'is-active': mode === m.value }"
                :aria-pressed="mode === m.value"
                @click="mode = m.value"
              >
                {{ $t(m.label) }}
              </button>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <span id="b64-variant" class="label">{{ $t('base64Tool.variant') }}</span>
            <div role="group" aria-labelledby="b64-variant" class="flex">
              <button
                v-for="v in variants"
                :key="v.value"
                type="button"
                class="seg"
                :class="{ 'is-active': variant === v.value }"
                :aria-pressed="variant === v.value"
                @click="variant = v.value"
              >
                {{ v.label }}
              </button>
            </div>
          </div>
        </div>

        <div>
          <label class="label" for="b64-input">
            <span class="label-text">
              {{ mode === 'encode' ? $t('base64Tool.plainLabel') : $t('base64Tool.encodedLabel') }}
            </span>
          </label>
          <textarea
            id="b64-input"
            v-model="input"
            rows="8"
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
            class="textarea textarea-bordered mt-2 w-full resize-y font-mono text-sm leading-relaxed"
            :placeholder="mode === 'encode' ? $t('base64Tool.plainPlaceholder') : $t('base64Tool.encodedPlaceholder')"
            @input="convertText"
          />
        </div>

        <div v-if="mode === 'encode'" class="flex flex-col gap-3 border-t border-base-300 pt-6">
          <span class="label">{{ $t('base64Tool.fileLabel') }}</span>
          <div class="flex flex-wrap items-center gap-3">
            <BaseButton variant="outline" size="sm" @click="pickFile">
              {{ $t('base64Tool.chooseFile') }}
            </BaseButton>
            <span v-if="file" class="data text-sm text-ink-3">
              {{ file.name }} · {{ (file.size / 1024).toFixed(1) }} KB
            </span>
          </div>
          <input ref="fileEl" type="file" class="sr-only" @change="onFile" />
        </div>

        <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <p v-if="error" class="data text-sm text-error" role="alert">{{ error }}</p>
          <p v-else-if="output" class="data text-sm text-ink-3" role="status">
            {{ $t('base64Tool.sizes', { inBytes: inBytes, outBytes: outBytes }) }}
          </p>
          <div class="flex flex-wrap gap-3">
            <BaseButton variant="outline" size="sm" :disabled="!output" @click="copyOutput">
              {{ $t('base64Tool.copy') }}
            </BaseButton>
            <BaseButton variant="ghost" size="sm" :disabled="!input && !output" @click="clearAll">
              {{ $t('base64Tool.clear') }}
            </BaseButton>
          </div>
        </div>

        <div>
          <span class="label">{{ $t('base64Tool.outputLabel') }}</span>
          <pre
            tabindex="0"
            class="out panel mt-2 max-h-[28rem] overflow-auto p-4 font-mono text-sm"
            :aria-label="$t('base64Tool.outputLabel')"
          ><code v-if="output">{{ output }}</code><span v-else class="text-ink-4">{{ $t('base64Tool.emptyOutput') }}</span></pre>
        </div>
      </div>
    </div>
  </PageShell>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { useToast } from '@/composables/useToast'
import {
  base64ByteLength,
  decodeBase64,
  encodeBase64,
  fileToBase64,
  type Base64Variant,
} from '@/lib/base64'
import PageShell from '@/components/layout/PageShell.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { copyText } from '@/lib/clipboard'

const { t } = useI18n()
const toast = useToast()

type Mode = 'encode' | 'decode'

const input = ref('')
const output = ref('')
const error = ref('')
const mode = ref<Mode>('encode')
const variant = ref<Base64Variant>('standard')
const file = shallowRef<File | null>(null)
const fileEl = ref<HTMLInputElement | null>(null)

const modes: { value: Mode; label: string }[] = [
  { value: 'encode', label: 'base64Tool.encode' },
  { value: 'decode', label: 'base64Tool.decode' },
]

const variants: { value: Base64Variant; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'url', label: 'URL-safe' },
]

const inBytes = computed(() => {
  if (file.value) return file.value.size
  return mode.value === 'encode'
    ? new TextEncoder().encode(input.value).length
    : base64ByteLength(input.value)
})
const outBytes = computed(() => new TextEncoder().encode(output.value).length)

let latest = 0

async function convert() {
  const id = ++latest
  error.value = ''
  output.value = ''
  if (file.value) {
    const encoded = await fileToBase64(file.value, variant.value)
    // Text or another file may have replaced this one while it was being read.
    if (id === latest) output.value = encoded
    return
  }
  if (mode.value === 'encode') {
    output.value = encodeBase64(input.value, variant.value)
    return
  }
  const result = decodeBase64(input.value)
  if (result.ok) output.value = result.value
  else error.value = result.error
}

function convertText() {
  file.value = null
  return convert()
}

watch(mode, convertText)
watch(variant, convert)

function pickFile() {
  fileEl.value?.click()
}

function onFile(event: Event) {
  const target = event.target as HTMLInputElement
  const picked = target.files?.[0]
  if (!picked) return
  file.value = picked
  input.value = ''
  // Picking the same file again would otherwise not fire `change`.
  target.value = ''
  return convert()
}

async function copyOutput() {
  if (await copyText(output.value)) toast.success(t('base64Tool.copied'))
  else toast.error(t('base64Tool.copyFailed'))
}

function clearAll() {
  input.value = ''
  return convertText()
}

usePageSeo({
  title: computed(() => t('head.base64Tool.title')),
  description: computed(() => t('head.base64Tool.dek')),
  ogLabel: 'Tools',
  breadcrumbs: [{ name: t('navigation.explore'), path: '/explore' }],
})
</script>

<style scoped>
.seg {
  min-width: 4.5rem;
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

.out {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
