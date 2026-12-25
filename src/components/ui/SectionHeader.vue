<template>
  <header data-section-header class="mb-10 max-w-3xl md:mb-12">
    <div v-if="kicker" class="section-head">
      <span class="marker-sm" aria-hidden="true"></span>
      <span class="label">{{ index }} / {{ kicker }}</span>
      <span class="section-head-rule" aria-hidden="true"></span>
    </div>

    <component :is="level" class="display-2 mt-4 text-balance text-base-content">{{
      title
    }}</component>

    <p v-if="lead" class="lead mt-4">{{ lead }}</p>

    <div v-if="$slots.meta" class="mt-5">
      <slot name="meta" />
    </div>
  </header>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    lead?: string
    /** Standalone pages pass "h1"; sections stay at h2 so a page has one h1. */
    level?: 'h1' | 'h2'
    /** Section number, e.g. "03"; shown together with `kicker`. */
    index?: string
    kicker?: string
  }>(),
  { level: 'h2' },
)
</script>
