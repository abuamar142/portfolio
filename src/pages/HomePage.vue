<template>
  <div class="min-h-screen bg-base-100">
    <HomePageSkeleton v-if="loading" />
    <ErrorState v-else-if="error" :message="$t('errors.load')" @retry="refresh" />

    <div v-else ref="content">
      <HeroSection />
      <AboutSection />
      <ExperienceSection />
      <ProjectsSection />
      <SkillsSection />
      <EducationSection />
      <AchievementsSection />
      <ContactSection />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'
import { usePortfolio } from '@/composables/usePortfolio'
import { whenIdle } from '@/motion/idle'
import { warmSections } from '@/motion/sectionHeights'

import HomePageSkeleton from '@/components/ui/HomePageSkeleton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'

import HeroSection from '@/components/sections/HeroSection.vue'
import AboutSection from '@/components/sections/AboutSection.vue'
import ExperienceSection from '@/components/sections/ExperienceSection.vue'
import ProjectsSection from '@/components/sections/ProjectsSection.vue'
import SkillsSection from '@/components/sections/SkillsSection.vue'
import EducationSection from '@/components/sections/EducationSection.vue'
import AchievementsSection from '@/components/sections/AchievementsSection.vue'
import ContactSection from '@/components/sections/ContactSection.vue'

const { loading, error, refresh } = usePortfolio()

const content = useTemplateRef<HTMLElement>('content')

watch(content, async (root, _, onCleanup) => {
  if (!root) return
  let left = false
  onCleanup(() => {
    left = true
  })
  await whenIdle()
  // Dynamic on purpose: GSAP must not hold up the content.
  const { startLandingMotion } = await import('@/motion/landing')
  if (left) return
  onCleanup(startLandingMotion(root))
  await warmSections(root)
})
</script>
