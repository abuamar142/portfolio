<template>
  <section :id="id" class="page-top">
    <div class="wrap pb-20 md:pb-28">
      <!-- Pages own exactly one h1; in-page sections stay at h2. -->
      <SectionHeader level="h1" :title="title" :lead="lead">
        <template v-if="$slots.meta" #meta>
          <slot name="meta" />
        </template>
      </SectionHeader>
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import SectionHeader from '@/components/ui/SectionHeader.vue'

defineProps<{ id?: string; title: string; lead?: string }>()
</script>
