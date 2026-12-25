<template>
  <li class="row">
    <router-link :to="postPath(post, $i18n.locale)" class="group block py-6">
      <div v-if="post.tags.length" class="flex flex-wrap gap-2">
        <TagChip v-for="tag in post.tags.slice(0, 3)" :key="tag" :tag="tag" />
      </div>
      <component
        :is="level"
        class="font-display text-xl leading-snug tracking-tight text-base-content transition-colors group-hover:text-primary"
        :class="{ 'mt-3': post.tags.length }"
      >
        {{ post.title }}
      </component>
      <p class="mt-2 font-mono text-[11px] uppercase tracking-wider text-ink-3">
        <time :datetime="post.date">{{ formatDateShort(post.date, $i18n.locale) }}</time>
        <template v-if="minutes">
          <span aria-hidden="true"> · </span>
          {{ minutes }} {{ $t('blog.readTimeShort') }}
        </template>
      </p>
      <p
        v-if="post.excerpt"
        class="mt-3 line-clamp-2 max-w-[72ch] text-sm leading-relaxed text-ink-2"
      >
        {{ post.excerpt }}
      </p>
    </router-link>
  </li>
</template>

<script setup lang="ts">
import TagChip from '@/components/ui/TagChip.vue'
import { formatDateShort } from '@/lib/formatDate'
import { postPath } from '@/lib/postPath'
import type { PostSummary } from '@/types/post'

withDefaults(defineProps<{ post: PostSummary; minutes?: number; level?: 'h2' | 'h3' }>(), {
  level: 'h3',
})
</script>
