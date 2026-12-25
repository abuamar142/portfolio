<template>
  <div v-if="variant === 'inline'" class="panel p-8" role="alert">
    <p class="text-base-content">{{ message }}</p>
    <slot />
  </div>
  <div
    v-else
    role="alert"
    class="page-top flex min-h-[70vh] items-center justify-center px-5 pb-20 md:px-8"
  >
    <div class="panel w-full max-w-md p-6 text-center md:p-8">
      <h2 class="display-2 text-base-content">{{ $t('errors.title') }}</h2>

      <p class="data mt-4 break-words">{{ message }}</p>

      <BaseButton variant="primary" full-width class="mt-6" @click="$emit('retry')">
        {{ $t('errors.retry') }}
      </BaseButton>

      <p class="label mt-4">
        {{ $t('errors.hint') }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'

defineProps<{
  message: string
  /** `inline` takes its action from the slot; `page` fills the screen and emits `retry`. */
  variant?: 'page' | 'inline'
}>()
defineEmits<{ retry: [] }>()
</script>
