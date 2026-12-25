<template>
  <div class="flex flex-wrap gap-1.5" role="list" :aria-label="label">
    <span v-for="skill in skills" :key="skill.name" role="listitem" class="chip">
      {{ skill.name }}
    </span>
  </div>
</template>

<script setup lang="ts">
import type { Skill } from '@/types/portfolio'

defineProps<{
  skills: Skill[]
  label: string
}>()
</script>
