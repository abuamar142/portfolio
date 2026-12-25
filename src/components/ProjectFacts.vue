<template>
  <div class="figure-block">
    <div v-if="shot" class="project-shot">
      <span>
        <img
          :src="shot.src"
          :srcset="shot.srcset"
          sizes="(min-width: 1024px) 45rem, 100vw"
          :alt="$t('projects.shotAlt', { title: project.title })"
          width="1280"
          height="800"
          class="aspect-[16/10] w-full object-cover"
        />
      </span>
    </div>
    <div class="figure-block-body flex flex-wrap gap-1.5">
      <span v-for="tech in project.technologies" :key="tech" class="chip">{{ tech }}</span>
    </div>
    <div
      v-if="project.githubUrl || project.liveUrl"
      class="figure-block-foot flex-row flex-wrap items-center gap-x-5 max-md:py-1"
    >
      <ProjectLinks :project="project" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ProjectLinks from '@/components/ProjectLinks.vue'
import { projectShot } from '@/lib/projectShots'
import type { Project } from '@/types/portfolio'

const props = defineProps<{ project: Project }>()
const shot = computed(() => projectShot(props.project))
</script>
