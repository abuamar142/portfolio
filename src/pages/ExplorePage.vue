<template>
  <PageShell id="explore" :title="$t('navigation.explore')">
    <div class="flex flex-col gap-10 md:gap-14">
      <section v-for="group in groups" :key="group.title">
        <div class="section-head pt-0">
          <span class="marker-sm" aria-hidden="true"></span>
          <h2 class="label">{{ group.title }}</h2>
          <span class="section-head-rule" aria-hidden="true"></span>
        </div>
        <ul class="mt-2">
          <li
            v-for="(entry, index) in group.entries"
            :key="entry.path"
            v-reveal
            :style="{ '--rv-i': index }"
            class="row"
          >
            <router-link
              :to="entry.path"
              class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 md:grid-cols-[110px_minmax(0,1fr)_auto] md:gap-8 md:py-8"
            >
              <span class="row-place max-md:hidden">{{ entry.path }}</span>
              <span class="min-w-0">
                <span class="row-title block">{{ entry.title }}</span>
                <span class="row-dek block">{{ entry.dek }}</span>
              </span>
              <ArrowRight class="row-arrow size-5" aria-hidden="true" />
            </router-link>
          </li>
        </ul>
      </section>
    </div>
  </PageShell>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageSeo } from '@/composables/usePageSeo'
import { ArrowRight } from 'lucide-vue-next'
import PageShell from '@/components/layout/PageShell.vue'

const { t } = useI18n()

/**
 * Directory of everything that is not a landing-page section. Each new
 * surface ships as one more `{ path, title, dek }` entry in its group.
 */
const groups = computed(() => [
  {
    title: t('explore.writing'),
    entries: [
      { path: '/blogs', title: t('navigation.blog'), dek: t('headings.blog') },
      { path: '/quotes', title: t('quotes.title'), dek: t('quotes.dek') },
    ],
  },
  {
    title: t('explore.tools'),
    entries: [
      { path: '/remove-bg', title: t('removeBg.title'), dek: t('removeBg.dek') },
      { path: '/qr', title: t('qr.title'), dek: t('qr.dek') },
      { path: '/waktu', title: t('focus.title'), dek: t('focus.dek') },
      { path: '/tebak-kata', title: t('game.title'), dek: t('game.dek') },
      { path: '/json', title: t('jsonTool.title'), dek: t('jsonTool.dek') },
      { path: '/base64', title: t('base64Tool.title'), dek: t('base64Tool.dek') },
      { path: '/hash', title: t('hashTool.title'), dek: t('hashTool.dek') },
      { path: '/uuid', title: t('uuidTool.title'), dek: t('uuidTool.dek') },
      { path: '/timestamp', title: t('timestampTool.title'), dek: t('timestampTool.dek') },
      { path: '/jwt', title: t('jwtTool.title'), dek: t('jwtTool.dek') },
    ],
  },
  {
    title: t('explore.collections'),
    entries: [
      { path: '/links', title: t('links.title'), dek: t('links.dek') },
      { path: '/snippets', title: t('snippets.title'), dek: t('snippets.dek') },
    ],
  },
])

usePageSeo({
  title: computed(() => t('navigation.explore')),
  description: computed(() => t('head.explore')),
  ogLabel: 'Explore',
})
</script>
