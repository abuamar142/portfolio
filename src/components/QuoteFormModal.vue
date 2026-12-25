<template>
  <BaseModal
    :open="show"
    :close-label="$t('common.close')"
    :labelled-by="`${id}-title`"
    @close="$emit('close')"
  >
    <h2 :id="`${id}-title`" class="font-bold text-lg mb-4">
      {{ quote ? $t('quotes.editTitle') : $t('quotes.createTitle') }}
    </h2>

    <form @submit.prevent="handleSubmit" class="space-y-3">
      <div>
        <label :for="`${id}-content`" class="label"><span class="label-text">{{ $t('quotes.contentLabel') }}</span></label>
        <textarea :id="`${id}-content`" v-model="form.content" required maxlength="500" rows="4" class="textarea textarea-bordered w-full resize-none" :placeholder="$t('quotes.contentPlaceholder')" />
        <p class="text-xs text-ink-4 mt-1 text-right">{{ form.content.length }}/500</p>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label :for="`${id}-author`" class="label"><span class="label-text">{{ $t('quotes.authorLabel') }}</span></label>
          <input :id="`${id}-author`" v-model="form.author_name" type="text" autocomplete="off" class="input input-bordered w-full" :placeholder="$t('quotes.authorPlaceholder')" />
        </div>
        <div>
          <label :for="`${id}-source`" class="label"><span class="label-text">{{ $t('quotes.sourceLabel') }}</span></label>
          <input :id="`${id}-source`" v-model="form.source" type="text" autocomplete="off" class="input input-bordered w-full" :placeholder="$t('quotes.sourcePlaceholder')" />
        </div>
      </div>

      <div class="form-control">
        <!-- The whole label is the hit area, 44px high for touch. -->
        <label class="label min-h-11 cursor-pointer justify-start gap-3">
          <input type="checkbox" v-model="form.is_anonymous" class="checkbox checkbox-primary" />
          <span class="label-text">{{ $t('quotes.anonymousLabel') }}</span>
        </label>
      </div>

      <div>
        <label :for="`${id}-tags`" class="label"><span class="label-text">{{ $t('quotes.tagsLabel') }}</span></label>
        <TagInput :id="`${id}-tags`" v-model="form.tags" :max="5" lowercase :placeholder="$t('quotes.tagsPlaceholder')" />
      </div>

      <p v-if="error" class="text-sm text-error">{{ error }}</p>

      <div :class="{ 'modal-action': quote }">
        <BaseButton v-if="quote" type="button" variant="ghost" @click="$emit('close')">
          {{ $t('quotes.cancel') }}
        </BaseButton>
        <BaseButton
          type="submit"
          variant="primary"
          :full-width="!quote"
          :loading="loading"
          :loading-label="quote ? $t('quotes.saving') : $t('quotes.posting')"
          :disabled="!form.content.trim()"
        >
          {{ quote ? $t('quotes.save') : $t('quotes.submit') }}
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, reactive, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { isAxiosError } from 'axios'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import TagInput from '@/components/ui/TagInput.vue'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'
import { createQuote, updateQuote } from '@/services/quote'
import type { Quote } from '@/types/quote'

const props = defineProps<{ show: boolean; quote?: Quote | null }>()
const emit = defineEmits<{ close: []; saved: [] }>()

const { t } = useI18n()
const { user } = useAuth()
const toast = useToast()
const id = useId()
const loading = ref(false)
const error = ref('')

const emptyForm = () => ({
  content: '',
  author_name: '',
  is_anonymous: false,
  source: '',
  tags: [] as string[],
})
const form = reactive(emptyForm())

// Pages mount one instance to create and one to edit, so an unsent new quote
// survives closing the dialog while an edit always starts from the saved quote.
watch(
  () => props.show,
  (isOpen) => {
    if (!isOpen) return
    error.value = ''
    if (props.quote) {
      const { content, author_name, is_anonymous, source, tags } = props.quote
      Object.assign(form, { content, author_name, is_anonymous, source, tags: tags || [] })
    } else if (user.value) {
      form.author_name = user.value.display_name || user.value.username || ''
    }
  },
)

async function handleSubmit() {
  loading.value = true
  error.value = ''

  const payload = {
    ...form,
    content: form.content.trim(),
    author_name: form.author_name.trim(),
    source: form.source.trim(),
  }

  try {
    if (props.quote) {
      await updateQuote(props.quote.id, payload)
      toast.success(t('quotes.updatedToast'))
    } else {
      await createQuote(payload)
      Object.assign(form, emptyForm())
      toast.success(t('quotes.postedToast'))
    }
    emit('saved')
    emit('close')
  } catch (e: unknown) {
    const data = isAxiosError(e) ? e.response?.data : undefined
    const fallback = props.quote ? t('quotes.updateFailed') : t('quotes.createFailed')
    error.value = data?.error?.details || data?.message || fallback
    toast.error(error.value)
  } finally {
    loading.value = false
  }
}
</script>
