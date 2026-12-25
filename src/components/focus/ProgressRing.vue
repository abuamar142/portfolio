<template>
  <div
    class="relative grid place-items-center"
    :style="{ width: `${SIZE}px`, height: `${SIZE}px` }"
  >
    <svg
      class="absolute inset-0 size-full -rotate-90"
      :viewBox="`0 0 ${SIZE} ${SIZE}`"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        :cx="SIZE / 2"
        :cy="SIZE / 2"
        :r="RADIUS"
        fill="none"
        stroke="currentColor"
        :stroke-width="STROKE_WIDTH"
        class="text-base-300"
      />
      <circle
        :cx="SIZE / 2"
        :cy="SIZE / 2"
        :r="RADIUS"
        fill="none"
        :stroke="TONE_COLOR[tone]"
        :stroke-width="STROKE_WIDTH"
        :stroke-dasharray="CIRCUMFERENCE"
        :stroke-dashoffset="offset"
        class="transition-[stroke-dashoffset] duration-200 ease-linear"
      />
    </svg>
    <div class="relative grid place-items-center px-6 text-center">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const SIZE = 280
const STROKE_WIDTH = 6
const RADIUS = (SIZE - STROKE_WIDTH) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

const TONE_COLOR = {
  focus: 'var(--color-primary)',
  break: 'var(--color-success)',
  done: 'var(--color-voltage-ink)',
}

const props = defineProps<{
  /** Elapsed fraction, 0..1. */
  progress: number
  tone: keyof typeof TONE_COLOR
}>()

const offset = computed(() => CIRCUMFERENCE * (1 - props.progress))
</script>
