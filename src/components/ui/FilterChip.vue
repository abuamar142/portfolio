<template>
  <m.button
    type="button"
    class="chip relative isolate min-h-11 transition-colors"
    :class="active ? 'text-voltage-ink' : 'hover:border-ink-4 hover:text-base-content'"
    :aria-pressed="active"
    :while-press="{ scale: 0.96 }"
  >
    <!-- One marker per group: Motion slides it from the old chip to the new. -->
    <m.span
      v-if="active"
      :layout-id="group"
      class="chip-accent absolute -inset-px -z-1 border"
      :transition="{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }"
      aria-hidden="true"
    />
    <slot />
  </m.button>
</template>

<script setup lang="ts">
import { m } from 'motion-v'

defineProps<{
  active: boolean
  /** Shared by the chips of one filter, unique on the page. */
  group: string
}>()
</script>
