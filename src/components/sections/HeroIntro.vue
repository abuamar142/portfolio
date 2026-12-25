<template>
  <div v-if="identity" class="flex flex-col">
    <p class="rise flex items-center gap-3" style="--rv-i: 0">
      <span class="marker-sm" aria-hidden="true"></span>
      <span class="data">{{ identity.location }} · {{ SITE_TIME_ZONE_LABEL }}</span>
    </p>

    <!-- Each phrase rises out of its own mask. CSS, not GSAP: the headline must
         not wait for a library, nor blink when one arrives. -->
    <h1 class="display-hero mt-6 text-base-content">
      <span class="line-mask"
        ><span class="line-rise" style="--rv-i: 1">{{ $t('hero.greeting') }}</span></span
      >{{ ' '
      }}<span class="line-mask"
        ><span class="line-rise" style="--rv-i: 2">{{ identity.nickname }}.</span></span
      >
    </h1>

    <!-- No entrance: it is the largest text on a phone, so it counts as the moment
         the page is there (LCP). -->
    <div class="mt-7 max-w-[46ch] border-t border-hairline-light pt-5">
      <p class="text-base leading-relaxed text-ink-2">{{ bio }}</p>
    </div>

    <div
      class="rise mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center"
      style="--rv-i: 3"
    >
      <router-link
        :to="{ path: homePath(locale), hash: '#projects' }"
        class="btn btn-primary min-h-11 gap-2 max-sm:col-span-2"
      >
        {{ $t('hero.cta.projects') }}
        <ArrowRight class="size-4" aria-hidden="true" />
      </router-link>
      <a
        :href="resumeHref"
        target="_blank"
        rel="noopener"
        class="btn btn-outline min-h-11 gap-2"
        @click="countVisit(resumeHref)"
      >
        <Download class="size-4" aria-hidden="true" />
        {{ $t('hero.cta.resume') }}
      </a>
      <a
        :href="`mailto:${identity.email}`"
        class="btn btn-ghost min-h-11 gap-2 max-sm:border-base-content max-sm:px-2"
      >
        {{ $t('hero.cta.contact') }}
      </a>
    </div>

    <ul class="rise mt-8 flex items-center gap-1" style="--rv-i: 4">
      <li v-for="link in socialLinks" :key="link.platform" class="[&_svg]:size-5">
        <SocialLink
          :platform="link.platform"
          :href="link.href"
          :label="link.label"
          class="px-2.5"
        />
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowRight, Download } from 'lucide-vue-next'
import SocialLink from '@/components/ui/SocialLink.vue'
import { SITE_TIME_ZONE_LABEL, useIdentity, useResumeHref } from '@/composables/useIdentity'
import { homePath } from '@/lib/homePath'
import { countVisit } from '@/services/visits'

const { t, locale } = useI18n()
const { identity } = useIdentity()
const resumeHref = useResumeHref()

const bio = computed(() =>
  locale.value === 'id' ? (identity.value?.bio_id ?? '') : (identity.value?.bio_en ?? ''),
)

const socialLinks = computed<
  { platform: 'github' | 'linkedin' | 'instagram'; href: string; label: string }[]
>(() => [
  { platform: 'github', href: identity.value?.github ?? '', label: t('hero.labels.github') },
  { platform: 'linkedin', href: identity.value?.linkedin ?? '', label: t('hero.labels.linkedin') },
  { platform: 'instagram', href: identity.value?.instagram ?? '', label: 'Instagram' },
])
</script>
