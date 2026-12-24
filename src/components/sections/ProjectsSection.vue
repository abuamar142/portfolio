<template>
  <section id="projects" class="section">
    <div class="wrap">
      <SectionHeader
        :title="$t('headings.projects')"
        :lead="$t('projects.subtitle')"
        index="03"
        :kicker="$t('navigation.projects')"
      >
        <template #meta>
          <p class="data flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              {{ projectCount }} {{ $t('meta.projects') }}
            </span>
            <span class="text-ink-4" aria-hidden="true">&middot;</span>
            <button
              v-if="projectCount > MAX_ITEMS_MOBILE"
              type="button"
              class="inline-flex min-h-11 items-center gap-1 font-sans text-sm font-medium text-ink-3 transition-colors hover:text-primary"
              :class="{ 'md:hidden': projectCount <= MAX_ITEMS }"
              @click="toggleShowAll"
            >
              {{ showAll ? $t('projects.buttons.seeLess') : $t('projects.buttons.viewAll') }}
              <ArrowUpRight class="size-4" aria-hidden="true" />
            </button>
          </p>
        </template>
      </SectionHeader>

      <!-- The first project is the flagship: it spans both columns on lg so the
           grid reflects content hierarchy instead of repeating one card size. -->
      <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <article
          v-for="(project, index) in displayedProjects"
          v-reveal
          :key="project.title"
          :style="{ '--rv-i': index % 2 }"
          class="figure-block lift flex flex-col"
          :class="{
            'lg:col-span-2': index === 0,
            'max-md:hidden': !showAll && index >= MAX_ITEMS_MOBILE,
          }"
        >
          <ProjectCard :project="project" />
        </article>
      </div>

      <div v-if="showAll" class="mt-8 flex justify-center">
        <BaseButton variant="ghost" size="sm" class="min-h-11" @click="toggleShowAll">
          {{ $t('projects.buttons.seeLess') }}
        </BaseButton>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { usePortfolio } from '@/composables/usePortfolio'
import { useStats } from '@/composables/useStats'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ProjectCard from '@/components/sections/ProjectCard.vue'
const { portfolio } = usePortfolio()
const { projectCount } = useStats()

const showAll = ref(false)

/** Cards before "view all". Phones stack them in one column, so they get fewer;
 *  CSS hides the difference, which keeps the breakpoint out of the script. */
const MAX_ITEMS = 6
const MAX_ITEMS_MOBILE = 4

const displayedProjects = computed(() => {
  const all = portfolio.value?.projects || []
  return showAll.value ? all : all.slice(0, MAX_ITEMS)
})

const toggleShowAll = () => {
  showAll.value = !showAll.value
}
</script>
