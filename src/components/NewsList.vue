<template>
  <LoadingBlock v-if="!digests?.length && status === 'loading'" />

  <ErrorState
    v-else-if="!digests?.length && status === 'failed'"
    variant="inline"
    :message="$t('news.loadFailed')"
  >
    <BaseButton class="mt-6" variant="outline" size="sm" @click="$emit('retry')">
      {{ $t('errors.retry') }}
    </BaseButton>
  </ErrorState>

  <p v-else-if="!digests?.length" class="panel p-8 text-center text-ink-2">
    {{ $t('news.empty') }}
  </p>

  <template v-else>
    <!-- The scroll margin keeps a link that is tabbed to out from under NewsDays. -->
    <article
      v-for="digest in digests"
      :id="digest.date"
      :key="digest.slug"
      class="border-t border-base-300 py-8 md:py-10 lg:grid lg:grid-cols-[12rem_minmax(0,45rem)] lg:gap-12 [&_a]:scroll-mt-12"
      lang="id"
    >
      <h2 class="font-display text-xl leading-snug text-base-content">
        <!-- A day leaves the front page after a week, but never its month. -->
        <router-link
          :to="`/news/${digest.date.slice(0, 7)}#${digest.date}`"
          class="hover:text-primary"
        >
          <time :datetime="digest.date">{{ formatDateLong(digest.date, 'id') }}</time>
        </router-link>
      </h2>
      <div class="blog-content mt-4 min-w-0 lg:mt-0" v-html="renderMarkdown(digest.body)"></div>
    </article>
  </template>
</template>

<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import LoadingBlock from '@/components/ui/LoadingBlock.vue'
import { formatDateLong } from '@/lib/formatDate'
import { renderMarkdown } from '@/lib/markdown'
import type { Post } from '@/types/post'

defineProps<{
  digests: Post[] | null
  /** Of the request that refreshes the digests; the last known ones stay visible. */
  status: 'loading' | 'ready' | 'failed'
}>()

defineEmits<{ retry: [] }>()
</script>
