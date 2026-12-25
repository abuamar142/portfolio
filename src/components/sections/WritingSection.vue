<template>
  <section id="writing" class="section">
    <div class="wrap">
      <SectionHeader :title="$t('headings.blog')" index="07" :kicker="$t('navigation.writing')" />

      <ul class="border-t border-base-300">
        <PostRow v-for="post in latest" :key="post.slug" :post="localize(post, $i18n.locale)" data-reveal />
      </ul>

      <div class="mt-8">
        <BaseButton variant="outline" size="sm" to="/blogs" :icon-right="ArrowRight">
          {{ $t('blog.backToList') }}
        </BaseButton>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import PostRow from '@/components/PostRow.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import { localize } from '@/lib/localize'
import type { PostSummary } from '@/types/post'

/**
 * Of the last build, written by scripts/portfolio/snapshot.ts and at most a few
 * minutes old. usePosts would send every article to a page that shows three.
 * The glob matches nothing on a fresh checkout.
 */
const [latest = []] = Object.values(
  import.meta.glob<PostSummary[]>('../../generated/latest-posts.json', {
    eager: true,
    import: 'default',
  }),
)
</script>
