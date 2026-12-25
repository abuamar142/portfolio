<template>
  <BaseModal
    :open="open"
    :close-label="$t('common.cancel')"
    :labelled-by="titleId"
    box-class="max-w-md"
    @close="$emit('cancel')"
  >
    <h2 :id="titleId" class="display-2 text-base-content">{{ title }}</h2>

    <div class="mt-6 flex flex-wrap justify-end gap-2">
      <BaseButton variant="ghost" size="sm" @click="$emit('cancel')">
        {{ $t('common.cancel') }}
      </BaseButton>
      <BaseButton
        variant="danger"
        size="sm"
        :loading="busy"
        @click="$emit('confirm')"
      >
        {{ $t('common.delete') }}
      </BaseButton>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { useId } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

/** The parent runs the delete, passes `busy` meanwhile and closes on success. */
defineProps<{
  open: boolean
  title: string
  busy?: boolean
}>()

defineEmits<{ confirm: []; cancel: [] }>()

const titleId = useId()
</script>
