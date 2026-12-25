<template>
  <section id="achievements" class="section">
    <div class="wrap">
      <SectionHeader
        :title="$t('headings.achievements')"
        :lead="$t('achievements.subtitle')"
        :index="'06'"
        :kicker="$t('navigation.achievements')"
      >
        <template #meta>
          <p class="data">{{ achievements.length }} {{ $t('meta.items') }}</p>
        </template>
      </SectionHeader>

      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div class="chip-rail flex gap-2 md:flex-wrap">
          <FilterChip
            group="achievement-filter"
            :active="activeFilter === 'all'"
            @click="activeFilter = 'all'"
          >
            {{ $t('achievements.filters.all') }}
            <span class="data">{{ achievements.length }}</span>
          </FilterChip>
          <FilterChip
            v-for="category in categories"
            :key="category.type"
            group="achievement-filter"
            :active="activeFilter === category.type"
            @click="activeFilter = category.type"
          >
            {{ $t('achievements.filters.' + category.type) }}
            <span class="data">{{ category.count }}</span>
          </FilterChip>
        </div>

        <div class="w-full lg:w-80 lg:shrink-0">
          <SearchInput
            v-model="searchQuery"
            :placeholder="$t('search.placeholder')"
            :results-count="searchQuery.trim() ? matchingAchievements.length : undefined"
          />
        </div>
      </div>

      <div
        v-if="visibleAchievements.length"
        class="relative mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout" :initial="false">
          <m.div
            v-for="(achievement, index) in visibleAchievements"
            :key="`${achievement.title}-${achievement.date}`"
            layout="position"
            :initial="motionReady ? { opacity: 0, y: 16 } : false"
            :animate="{ opacity: 1, y: 0 }"
            :exit="{ opacity: 0, transition: { duration: 0.15 } }"
            :transition="{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }"
            class="flex"
            :class="{ 'max-md:hidden': !showAll && index >= MAX_ITEMS_MOBILE }"
          >
            <AchievementCard :achievement="achievement" class="w-full" />
          </m.div>
        </AnimatePresence>
      </div>

      <div
        v-if="matchingAchievements.length > MAX_ITEMS_MOBILE"
        class="mt-8 flex justify-center"
        :class="{ 'md:hidden': matchingAchievements.length <= MAX_ITEMS }"
      >
        <BaseButton variant="ghost" size="sm" class="min-h-11" @click="toggleShowAll">
          {{ showAll ? $t('achievements.buttons.seeLess') : $t('achievements.buttons.seeMore') }}
        </BaseButton>
      </div>

      <div v-if="matchingAchievements.length === 0" class="panel mt-6 p-8 text-center">
        <p class="text-sm text-ink-2">
          {{ searchQuery.trim() ? $t('search.noResults') : $t('achievements.empty') }}
        </p>
        <button
          v-if="searchQuery.trim()"
          type="button"
          class="mt-2 inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4 transition-opacity hover:opacity-80"
          @click="searchQuery = ''"
        >
          {{ $t('search.clearSearch') }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { AnimatePresence, m } from 'motion-v'
import { usePortfolio } from '@/composables/usePortfolio'
import { motionReady } from '@/motion/features'
import AchievementCard from '@/components/ui/AchievementCard.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import SearchInput from '@/components/ui/SearchInput.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const { portfolio } = usePortfolio()

const achievements = computed(() => portfolio.value?.achievements || [])
const activeFilter = ref<string>('all')
const searchQuery = ref<string>('')
const showAll = ref<boolean>(false)

/** Cards before "see more". Phones stack them in one column, so they get fewer;
 *  CSS hides the difference, which keeps the breakpoint out of the script. */
const MAX_ITEMS = 6
const MAX_ITEMS_MOBILE = 3

watch([activeFilter, searchQuery], () => {
  showAll.value = false
})

const TYPES = ['certificate', 'certification', 'webinar', 'seminar', 'contribution'] as const

/** Filters worth offering: a type without entries would lead to an empty list. */
const categories = computed(() =>
  TYPES.map((type) => ({
    type,
    count: achievements.value.filter((achievement) => achievement.type === type).length,
  })).filter((category) => category.count > 0),
)

const matchingAchievements = computed(() => {
  let filtered = achievements.value

  if (activeFilter.value !== 'all') {
    filtered = filtered.filter((achievement) => achievement.type === activeFilter.value)
  }

  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase().trim()
    filtered = filtered.filter((achievement) => {
      return (
        achievement.title.toLowerCase().includes(query) ||
        achievement.organizer.toLowerCase().includes(query) ||
        achievement.description?.toLowerCase().includes(query) ||
        achievement.certificate_number?.toLowerCase().includes(query) ||
        achievement.participant_as?.toLowerCase().includes(query)
      )
    })
  }

  return filtered
})

const visibleAchievements = computed(() =>
  showAll.value ? matchingAchievements.value : matchingAchievements.value.slice(0, MAX_ITEMS),
)

const toggleShowAll = () => {
  showAll.value = !showAll.value
}
</script>
