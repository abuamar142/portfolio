<template>
  <nav v-if="dates.length > 1" class="mb-8" :aria-label="$t('news.jump')">
    <ul class="chip-rail flex gap-2 md:flex-wrap">
      <li v-for="date in dates" :key="date">
        <!-- Not a router-link: it ignores the hash and would mark every day as current. -->
        <a
          :href="`#${date}`"
          :aria-label="formatDateLong(date, $i18n.locale)"
          class="chip min-h-11 min-w-11 justify-center transition-colors hover:border-ink-4 hover:text-base-content"
          @click.prevent="$router.push({ hash: `#${date}` })"
        >
          {{ Number(date.slice(8)) }}
        </a>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { formatDateLong } from '@/lib/formatDate'

defineProps<{
  /** YYYY-MM-DD, in the order of the digests on the page. */
  dates: string[]
}>()
</script>
