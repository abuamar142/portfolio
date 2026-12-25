<template>
  <PageShell id="news" :title="$t('news.heading')" :lead="$t('news.dek')">
    <template #meta>
      <p class="max-w-[62ch] text-sm text-ink-3">{{ $t('news.note') }}</p>
    </template>

    <LoadingBlock v-if="!digests?.length && status === 'loading'" />

    <ErrorState
      v-else-if="!digests?.length && status === 'failed'"
      variant="inline"
      :message="$t('news.loadFailed')"
    >
      <BaseButton class="mt-6" variant="outline" size="sm" @click="refresh">
        {{ $t('errors.retry') }}
      </BaseButton>
    </ErrorState>

    <p v-else-if="!digests?.length" class="panel p-8 text-center text-ink-2">
      {{ $t('news.empty') }}
    </p>

    <template v-else>
      <article
        v-for="digest in visible"
        :id="digest.date"
        :key="digest.slug"
        class="scroll-mt-24 border-t border-base-300 py-8 md:py-10 lg:grid lg:grid-cols-[12rem_minmax(0,45rem)] lg:gap-12"
        lang="id"
      >
        <h2 class="font-display text-xl leading-snug text-base-content">
          <router-link :to="{ hash: `#${digest.date}` }" class="hover:text-primary">
            <time :datetime="digest.date">{{ formatDateLong(digest.date, 'id') }}</time>
          </router-link>
        </h2>
        <div class="blog-content mt-4 min-w-0 lg:mt-0" v-html="renderMarkdown(digest.body)"></div>
      </article>

      <div v-if="digests.length > shown" class="mt-8 flex justify-center">
        <BaseButton variant="outline" size="sm" @click="shown += PER_STEP">
          {{ $t('news.older') }}
        </BaseButton>
      </div>
    </template>
  </PageShell>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageShell from '@/components/layout/PageShell.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import LoadingBlock from '@/components/ui/LoadingBlock.vue'
import { useNews } from '@/composables/useNews'
import { usePageSeo } from '@/composables/usePageSeo'
import { formatDateLong } from '@/lib/formatDate'
import { renderMarkdown } from '@/lib/markdown'

const PER_STEP = 7

const { t } = useI18n()
const route = useRoute()
const { posts: digests, status, refresh } = useNews()

// A link to an older day has to find that day on the page.
const linked = digests.value?.findIndex(({ date }) => `#${date}` === route.hash) ?? -1
const shown = ref(Math.max(PER_STEP, linked + 1))
const visible = computed(() => digests.value?.slice(0, shown.value))

usePageSeo({
  title: computed(() => t('news.heading')),
  description: computed(() => t('news.dek')),
  meta: computed(() => (digests.value?.length ? [] : [{ name: 'robots', content: 'noindex' }])),
})
</script>
