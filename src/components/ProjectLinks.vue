<template>
  <router-link
    v-if="story && project.storySlug"
    :to="`/blogs/${project.storySlug}`"
    :class="[LINK, 'text-primary transition-opacity hover:opacity-80']"
  >
    <BookOpen class="size-3.5" aria-hidden="true" />
    {{ $t('projects.buttons.story') }}
  </router-link>
  <a
    v-if="project.githubUrl"
    :href="safeHref(project.githubUrl)"
    target="_blank"
    rel="noopener noreferrer"
    :class="[LINK, 'text-ink-2 transition-colors hover:text-base-content']"
  >
    <Github class="size-3.5" aria-hidden="true" />
    {{ $t('projects.buttons.github') }}
  </a>
  <a
    v-if="project.liveUrl"
    :href="safeHref(project.liveUrl)"
    target="_blank"
    rel="noopener noreferrer"
    :class="[LINK, 'group/link text-primary transition-opacity hover:opacity-80']"
  >
    <ArrowUpRight
      class="size-3.5 transition-transform duration-300 group-hover/link:-translate-y-1 group-hover/link:translate-x-1"
      aria-hidden="true"
    />
    {{ $t(onPlayStore ? 'projects.buttons.playStore' : 'projects.buttons.demo') }}
  </a>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, BookOpen, Github } from 'lucide-vue-next'
import { safeHref } from '@/lib/safeHref'
import type { Project } from '@/types/portfolio'

const props = defineProps<{
  project: Project
  /** With a link to the story; not on the story's own page. */
  story?: boolean
}>()

const LINK =
  'inline-flex min-h-11 items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider'

const onPlayStore = computed(() => props.project.liveUrl?.startsWith('https://play.google.com/'))
</script>
