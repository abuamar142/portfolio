<template>
  <nav v-if="months.length" class="mb-8" :aria-label="$t('news.archive')">
    <ul class="chip-rail flex gap-2 md:flex-wrap">
      <li v-for="{ month, days } in months" :key="month">
        <router-link
          :to="`/news/${month}`"
          class="chip min-h-11 px-4 transition-colors hover:border-ink-4 hover:text-base-content"
          exact-active-class="chip-accent"
        >
          {{ formatMonth(month, $i18n.locale) }}
          <span class="text-ink-3">{{ $t('news.days', days) }}</span>
        </router-link>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { formatMonth } from '@/lib/formatDate'

/** The months the build made a page for, newest first; see scripts/portfolio/snapshot.ts. */
const snapshots = import.meta.glob<{ month: string; days: number }[]>(
  '../generated/news-months.json',
  { eager: true, import: 'default' },
)
const months = Object.values(snapshots)[0] ?? []
</script>
