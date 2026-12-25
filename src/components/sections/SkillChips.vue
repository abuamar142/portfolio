<template>
  <div class="flex flex-wrap gap-1.5" role="list" :aria-label="label">
    <span v-for="skill in skills" :key="skill.name" role="listitem" class="chip">
      {{ skill.name }}
      <span class="skill-dots" :class="`skill-dots-${skill.level}`" aria-hidden="true">
        <span v-for="n in LEVEL_MAX" :key="n" class="skill-dot" />
      </span>
      <span class="sr-only">{{ $t(`skills.levels.${skill.level}`) }}</span>
    </span>
  </div>
</template>

<script setup lang="ts">
import type { Skill } from '@/types/portfolio'

defineProps<{
  skills: Skill[]
  label: string
}>()

/** Matches the four levels the database stores. */
const LEVEL_MAX = 4
</script>

<style scoped>
.skill-dots {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-left: 0.125rem;
}

.skill-dot {
  width: 4px;
  height: 4px;
  border-radius: 9999px;
  border: 1px solid currentColor;
}
.skill-dots-beginner .skill-dot:nth-child(-n + 1),
.skill-dots-intermediate .skill-dot:nth-child(-n + 2),
.skill-dots-advanced .skill-dot:nth-child(-n + 3),
.skill-dots-expert .skill-dot:nth-child(-n + 4) {
  background: var(--color-voltage-ink);
  border-color: var(--color-voltage-ink);
}
</style>
