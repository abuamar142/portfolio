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
          <p class="data">{{ projectCount }} {{ $t('meta.projects') }}</p>
        </template>
      </SectionHeader>

      <!-- Keyed by position: titles change with the language, and the scroll motion
           holds on to these elements. -->
      <ol class="project-stack" :style="{ '--n': featured.length }">
        <li
          v-for="(project, index) in featured"
          :key="index"
          :style="{ '--i': index }"
          class="figure-block flex"
        >
          <ProjectCard :project="project" :featured="`${index + 1} / ${featured.length}`" />
        </li>
      </ol>

      <!-- Two columns; an odd last card takes the full row instead of leaving a hole. -->
      <div
        v-if="visibleRest.length"
        class="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2"
        :class="{ 'max-md:hidden': !showAll }"
      >
        <m.article
          v-for="(project, index) in visibleRest"
          :key="index"
          class="figure-block flex flex-col lg:last:odd:col-span-2"
          :initial="motionReady ? { opacity: 0, y: 20 } : false"
          :animate="{ opacity: 1, y: 0 }"
          :while-hover="{ y: -2 }"
          :transition="{
            duration: 0.45,
            ease: [0.16, 1, 0.3, 1],
            opacity: { delay: Math.min(index, 6) * 0.04 },
          }"
        >
          <ProjectCard :project="project" />
        </m.article>
      </div>

      <div v-if="rest.length" class="mt-8 flex justify-center">
        <BaseButton variant="ghost" size="sm" class="min-h-11" @click="showAll = !showAll">
          {{ showAll ? $t('projects.buttons.seeLess') : $t('projects.buttons.viewAll') }}
        </BaseButton>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { m } from 'motion-v'
import { usePortfolio } from '@/composables/usePortfolio'
import { useStats } from '@/composables/useStats'
import { splitFeatured } from '@/lib/projectShots'
import { motionReady } from '@/motion/features'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ProjectCard from '@/components/sections/ProjectCard.vue'

const { portfolio } = usePortfolio()
const { projectCount } = useStats()

const showAll = ref(false)

/** Cards in the stack, then cards below it before "view all". Phones start with
 *  the stack alone; CSS hides the rest, which keeps the breakpoint out of here. */
const MAX_FEATURED = 4
const MAX_REST = 2

const split = computed(() => splitFeatured(portfolio.value?.projects ?? [], MAX_FEATURED))
const featured = computed(() => split.value.featured)
const rest = computed(() => split.value.rest)
const visibleRest = computed(() => (showAll.value ? rest.value : rest.value.slice(0, MAX_REST)))
</script>
