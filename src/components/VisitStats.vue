<template>
  <section class="mt-10">
    <div class="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 class="display-2">{{ $t('dashboard.visits.title') }}</h2>
      <p class="data">{{ $t('dashboard.visits.period') }}</p>
    </div>

    <p v-if="failed" class="panel p-4 text-sm text-ink-4">{{ $t('dashboard.visits.failed') }}</p>
    <LoadingBlock v-else-if="!stats" />

    <template v-else>
      <div class="grid grid-cols-3 gap-2 sm:gap-4">
        <div v-for="total in totals" :key="total.label" class="panel px-2.5 py-4 sm:p-6">
          <p class="label">{{ $t(total.label) }}</p>
          <p class="display-2">{{ total.value }}</p>
        </div>
      </div>

      <div class="panel mt-4 p-4 sm:p-6">
        <p class="label">{{ $t('dashboard.visits.perDay') }}</p>
        <ol class="mt-4 flex h-28 items-end gap-0.5 sm:gap-1">
          <li
            v-for="day in stats.daily"
            :key="day.day"
            class="flex h-full flex-1 items-end"
            :title="`${formatDateShort(day.day, $i18n.locale)}: ${day.visitors}`"
          >
            <span class="sr-only">
              {{ formatDateShort(day.day, $i18n.locale) }}: {{ day.visitors }}
            </span>
            <span
              class="min-h-px w-full"
              :class="day.visitors ? 'bg-voltage' : 'bg-base-300'"
              :style="{ height: `${(day.visitors / busiest) * 100}%` }"
              aria-hidden="true"
            ></span>
          </li>
        </ol>
      </div>

      <!-- grid-cols-1 clamps the track, or a long path would widen the page. -->
      <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div v-for="list in lists" :key="list.label" class="panel p-4 sm:p-6">
          <p class="label">{{ $t(list.label) }}</p>
          <ol v-if="list.items.length" class="mt-3 space-y-2">
            <li v-for="item in list.items" :key="item.name" class="flex justify-between gap-4 text-sm">
              <span class="min-w-0 truncate">{{ item.name }}</span>
              <span class="data">{{ item.views }}</span>
            </li>
          </ol>
          <p v-else class="mt-3 text-sm text-ink-4">{{ $t('dashboard.empty') }}</p>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import LoadingBlock from '@/components/ui/LoadingBlock.vue'
import { formatDateShort } from '@/lib/formatDate'
import { fetchVisits, type VisitStats } from '@/services/visits'

const MAX_ROWS = 8

const stats = ref<VisitStats | null>(null)
const failed = ref(false)

const sum = (counts: { views: number }[]) => counts.reduce((total, { views }) => total + views, 0)

const pages = computed(() => stats.value?.pages.filter(({ name }) => !name.endsWith('.pdf')) ?? [])
const cvs = computed(() => stats.value?.pages.filter(({ name }) => name.endsWith('.pdf')) ?? [])
const daily = computed(() => stats.value?.daily.map(({ visitors }) => visitors) ?? [])
const busiest = computed(() => Math.max(1, ...daily.value))

const totals = computed(() => [
  { label: 'dashboard.visits.visitors', value: daily.value.reduce((a, b) => a + b, 0) },
  { label: 'dashboard.visits.views', value: sum(pages.value) },
  { label: 'dashboard.visits.cv', value: sum(cvs.value) },
])

const lists = computed(() => [
  { label: 'dashboard.visits.pages', items: pages.value.slice(0, MAX_ROWS) },
  { label: 'dashboard.visits.sources', items: stats.value?.sources.slice(0, MAX_ROWS) ?? [] },
])

onMounted(async () => {
  try {
    stats.value = await fetchVisits()
  } catch {
    failed.value = true
  }
})
</script>
