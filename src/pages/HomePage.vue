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
      <WritingSection />
      <ContactSection />
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, hydrateOnIdle, useTemplateRef, watch, type Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useHead } from '@unhead/vue'
import { usePortfolio } from '@/composables/usePortfolio'
import { homePath } from '@/lib/homePath'
import { SITE_URL } from '@/site'
import { whenIdle } from '@/motion/idle'
import { warmSections } from '@/motion/sectionHeights'

import HomePageSkeleton from '@/components/ui/HomePageSkeleton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'

import HeroSection from '@/components/sections/HeroSection.vue'
import About from '@/components/sections/AboutSection.vue'
import Experience from '@/components/sections/ExperienceSection.vue'
import Projects from '@/components/sections/ProjectsSection.vue'
import Skills from '@/components/sections/SkillsSection.vue'
import Education from '@/components/sections/EducationSection.vue'
import Achievements from '@/components/sections/AchievementsSection.vue'
import Writing from '@/components/sections/WritingSection.vue'
import Contact from '@/components/sections/ContactSection.vue'

/**
 * Vue takes over each prerendered section below the first screen in an idle
 * moment of its own: all of them at once froze slow phones.
 */
const whenFree = (section: Component) =>
  defineAsyncComponent({ loader: () => Promise.resolve(section), hydrate: hydrateOnIdle() })

const AboutSection = whenFree(About)
const ExperienceSection = whenFree(Experience)
const ProjectsSection = whenFree(Projects)
const SkillsSection = whenFree(Skills)
const EducationSection = whenFree(Education)
const AchievementsSection = whenFree(Achievements)
const WritingSection = whenFree(Writing)
const ContactSection = whenFree(Contact)

const { loading, error, refresh } = usePortfolio()

const route = useRoute()
const router = useRouter()
const { locale } = useI18n()
// The address follows the language, so that it can be shared as it is read.
watch(locale, (language) => {
  const path = homePath(language)
  if (path !== route.path) void router.replace(path)
})

useHead({
  link: [
    { rel: 'alternate', hreflang: 'id', href: `${SITE_URL}/` },
    { rel: 'alternate', hreflang: 'en', href: `${SITE_URL}/en` },
    { rel: 'alternate', hreflang: 'x-default', href: `${SITE_URL}/` },
  ],
})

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
