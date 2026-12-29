<template>
  <PageShell id="news" :title="title" :lead="$t('news.monthDek', { month: monthName })">
    <template #meta>
      <router-link to="/news" class="action text-sm">
        <ArrowLeft class="size-4" aria-hidden="true" />
        {{ $t('news.latest') }}
      </router-link>
    </template>

    <NewsArchive />
    <NewsDays :dates="digests?.map(({ date }) => date) ?? []" />

    <NewsList :digests="digests" :status="status" @retry="refresh" />
  </PageShell>
</template>

<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowLeft } from 'lucide-vue-next'
import NewsArchive from '@/components/NewsArchive.vue'
import NewsDays from '@/components/NewsDays.vue'
import NewsList from '@/components/NewsList.vue'
import PageShell from '@/components/layout/PageShell.vue'
import { useNewsMonth } from '@/composables/useNews'
import { usePageSeo } from '@/composables/usePageSeo'
import { formatMonth } from '@/lib/formatDate'

const props = defineProps<{
  /** YYYY-MM, from the address. */
  month: string
}>()

const { t, locale } = useI18n()
const { digests, status, refresh } = useNewsMonth(toRef(props, 'month'))

const monthName = computed(() => formatMonth(props.month, locale.value))
const title = computed(() => t('news.monthHeading', { month: monthName.value }))

usePageSeo({
  title,
  description: computed(() => t('news.monthDek', { month: monthName.value })),
  meta: computed(() => (digests.value?.length ? [] : [{ name: 'robots', content: 'noindex' }])),
  breadcrumbs: [{ name: t('news.heading'), path: '/news' }],
})
</script>
