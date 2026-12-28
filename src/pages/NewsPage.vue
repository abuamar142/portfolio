<template>
  <PageShell id="news" :title="$t('news.heading')" :lead="$t('news.dek')">
    <template #meta>
      <p class="max-w-[62ch] text-sm text-ink-3">{{ $t('news.note') }}</p>
    </template>

    <NewsArchive />

    <NewsList :digests="digests" :status="status" @retry="refresh" />

    <div v-if="hasOlder" class="mt-8 flex justify-center">
      <BaseButton variant="outline" size="sm" :loading="loadingOlder" @click="loadOlder">
        {{ $t('news.older') }}
      </BaseButton>
    </div>
  </PageShell>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import NewsArchive from '@/components/NewsArchive.vue'
import NewsList from '@/components/NewsList.vue'
import PageShell from '@/components/layout/PageShell.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useNews } from '@/composables/useNews'
import { usePageSeo } from '@/composables/usePageSeo'
import { useToast } from '@/composables/useToast'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const { digests, hasOlder, status, refresh, showOlder } = useNews()

const loadingOlder = ref(false)

async function loadOlder() {
  loadingOlder.value = true
  try {
    await showOlder()
  } catch {
    toast.error(t('news.loadFailed'))
  } finally {
    loadingOlder.value = false
  }
}

// Links to /news#2026-12-25 outlive the week that day is on this page. Only the
// API knows for sure: a day published just now is not in the build yet.
watch(status, (state) => {
  const day = /^#((\d{4}-\d{2})-\d{2})$/.exec(route.hash)
  if (!day || state === 'loading' || digests.value?.some(({ date }) => date === day[1])) return
  void router.replace(`/news/${day[2]}${route.hash}`)
})

usePageSeo({
  title: computed(() => t('news.heading')),
  description: computed(() => t('news.dek')),
  meta: computed(() => (digests.value?.length ? [] : [{ name: 'robots', content: 'noindex' }])),
})
</script>
