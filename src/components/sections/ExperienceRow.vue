<template>
  <article
    data-reveal
    class="row grid gap-4 py-7 md:grid-cols-[minmax(0,180px)_minmax(0,1fr)] md:gap-8 md:py-8"
  >
    <div class="row-place">
      <p>{{ localizeDuration(experience.duration, $t('meta.present')) }}</p>
      <p class="mt-1">{{ experience.company }}</p>
    </div>

    <div class="min-w-0">
      <div class="flex flex-wrap items-center gap-2">
        <h3 class="row-title">{{ experience.position }}</h3>
        <span v-if="employmentType" class="chip chip-accent">
          {{ employmentType }}
        </span>
      </div>

      <ul :id="listId" class="mt-3 space-y-2">
        <li
          v-for="(desc, index) in experience.description"
          :key="desc"
          class="flex gap-2.5 text-sm leading-relaxed text-ink-2"
          :class="{ 'max-md:hidden': collapsible && !expanded && index >= MOBILE_POINTS }"
        >
          <span
            class="mt-2 size-[3px] shrink-0 bg-voltage"
            aria-hidden="true"
          ></span>
          <span class="max-w-[88ch]">{{ desc }}</span>
        </li>
      </ul>

      <button
        v-if="collapsible"
        type="button"
        class="-mb-2 inline-flex min-h-11 items-center font-sans text-[13px] font-medium text-voltage-ink underline underline-offset-4 md:hidden"
        :aria-expanded="expanded"
        :aria-controls="listId"
        @click="expanded = !expanded"
      >
        {{ expanded ? $t('common.showLess') : $t('common.showMore') }}
      </button>

      <ul v-if="experience.technologies?.length" class="mt-4 flex flex-wrap gap-1.5">
        <li v-for="tech in experience.technologies" :key="tech" class="chip">
          {{ tech }}
        </li>
      </ul>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { localizeDuration } from '@/lib/duration'
import type { Experience } from '@/types/portfolio'

const props = defineProps<{
  experience: Experience
}>()

const { t, te } = useI18n()

/** Points a phone shows before the toggle. */
const MOBILE_POINTS = 2
const listId = `points-${useId()}`
const expanded = ref(false)

/** A toggle that hides a single point takes as much room as the point itself. */
const collapsible = computed(() => props.experience.description.length > MOBILE_POINTS + 1)

/**
 * Employment-type badge. The data layer has no contract field for this, so the
 * badge only renders when a matching locale key exists; otherwise the row stays
 * badge-free rather than inventing a label.
 */
const employmentType = computed(() => {
  const key = `experience.types.${props.experience.company}`
  return te(key) ? t(key) : null
})
</script>
