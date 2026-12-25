<template>
  <div class="flex flex-1 flex-col" :class="{ 'lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr_auto]': featured }">
    <div class="figure-block-head lg:col-span-2">
      <span class="label label-voltage">{{ primaryTech }}</span>
      <span v-if="featured" class="data" aria-hidden="true">{{ featured }}</span>
    </div>

    <div
      v-if="shot"
      class="project-shot"
      :class="{ 'lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:border-b-0 lg:border-l lg:border-hairline-light': featured }"
    >
      <span>
        <img
          :src="shot.src"
          :srcset="shot.srcset"
          sizes="(min-width: 1024px) 50vw, 100vw"
          :alt="$t('projects.shotAlt', { title: project.title })"
          width="1280"
          height="800"
          loading="lazy"
          decoding="async"
          class="aspect-[16/10] w-full object-cover"
        />
      </span>
    </div>

    <div class="figure-block-body flex flex-1 flex-col" :class="{ 'lg:justify-center lg:px-10': featured }">
      <h3 :class="featured ? 'display-2 text-balance' : 'row-title'">
        {{ project.title }}
      </h3>

      <ExpandableText
        v-if="project.description"
        :class="featured ? 'mt-3' : 'mt-1.5'"
        text-class="text-base leading-relaxed text-ink-3"
        :lines="3"
      >
        {{ project.description }}
      </ExpandableText>

      <div
        v-if="project.technologies.length"
        class="mt-4 flex flex-wrap items-center gap-1.5"
      >
        <span v-for="tech in project.technologies.slice(0, 5)" :key="tech" class="chip">
          {{ tech }}
        </span>
        <span
          v-if="project.technologies.length > 5"
          class="data"
        >
          +{{ project.technologies.length - 5 }}
        </span>
      </div>
    </div>

    <div
      v-if="project.githubUrl || project.liveUrl"
      class="figure-block-foot mt-auto flex-row items-center gap-x-5 max-md:py-1"
      :class="{ 'lg:px-10': featured }"
    >
      <a
        v-if="project.githubUrl"
        :href="safeHref(project.githubUrl)"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex min-h-11 items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-2 transition-colors hover:text-base-content"
      >
        <Github class="size-3.5" aria-hidden="true" />
        {{ $t('projects.buttons.github') }}
      </a>
      <a
        v-if="project.liveUrl"
        :href="safeHref(project.liveUrl)"
        target="_blank"
        rel="noopener noreferrer"
        class="group/link inline-flex min-h-11 items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-primary transition-opacity hover:opacity-80"
      >
        <ArrowUpRight
          class="size-3.5 transition-transform duration-300 group-hover/link:-translate-y-1 group-hover/link:translate-x-1"
          aria-hidden="true"
        />
        {{ $t(onPlayStore ? 'projects.buttons.playStore' : 'projects.buttons.demo') }}
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, Github } from 'lucide-vue-next'
import type { Project } from '@/types/portfolio'
import { projectShot } from '@/lib/projectShots'
import { safeHref } from '@/lib/safeHref'
import ExpandableText from '@/components/ui/ExpandableText.vue'

const props = defineProps<{
  project: Project
  /** Position label such as "1 / 4". Turns the card into a two-column spread. */
  featured?: string
}>()

const shot = computed(() => projectShot(props.project))
const onPlayStore = computed(() => props.project.liveUrl?.startsWith('https://play.google.com/'))

/** Lead framework label, like the reference's card eyebrow. Falls back to first tech. */
const primaryTech = computed(() => props.project.technologies[0] ?? 'Project')
</script>
