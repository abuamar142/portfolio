<template>
  <article class="figure-block flex flex-col">
    <div class="figure-block-head">
      <span class="label">{{ $t('achievements.categories.' + achievement.type) }}</span>
      <p class="data">{{ formatDate(achievement.date) }}</p>
    </div>

    <div class="figure-block-body flex flex-1 flex-col">
      <h3 class="heading-sm">{{ achievement.title }}</h3>

      <p class="mt-2 font-serif text-[0.9375rem] leading-snug text-ink-3">
        {{ achievement.organizer }}
      </p>

      <!-- A contribution explains what was shipped, so it keeps its links, the
           author's line breaks, and more room than a certificate line. -->
      <template v-if="contribution">
        <ExpandableText
          v-if="contribution.segments.length"
          class="mt-3"
          text-class="whitespace-pre-line text-sm text-ink-2"
          :lines="4"
          always
        >
          <template v-for="(segment, index) in contribution.segments" :key="index">
            <a
              v-if="segment.type === 'link'"
              :href="safeHref(segment.value)"
              target="_blank"
              rel="noopener noreferrer"
              class="break-all text-primary underline underline-offset-2 transition-opacity hover:opacity-80"
            >{{ segment.value }}</a>
            <template v-else>{{ segment.value }}</template>
          </template>
        </ExpandableText>

        <ul v-if="contribution.links.length" class="mt-2 flex flex-wrap gap-x-5">
          <li v-for="link in contribution.links" :key="link.href">
            <a
              :href="safeHref(link.href)"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-11 items-center gap-1.5 font-sans text-[13px] font-medium text-voltage-ink underline-offset-4 hover:underline"
            >
              {{ $t('achievements.links.' + link.kind) }}
              <ArrowUpRight class="size-3.5" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </template>
      <p v-else-if="achievement.description" class="mt-3 line-clamp-3 text-sm text-ink-2">
        {{ achievement.description }}
      </p>

      <div
        v-if="achievement.certificate_number || achievement.participant_as || achievement.valid_until"
        class="mt-4 space-y-1.5"
      >
        <p v-if="achievement.certificate_number" class="data">
          {{ achievement.certificate_number }}
        </p>
        <p v-if="achievement.participant_as" class="label">
          {{ achievement.participant_as }}
        </p>
        <p v-if="achievement.valid_until" class="data">
          {{ $t('achievements.validUntil', { date: formatDate(achievement.valid_until) }) }}
        </p>
      </div>
    </div>

    <div v-if="achievement.file_key" class="figure-block-foot">
      <div class="flex justify-end">
        <BaseButton
          variant="ghost"
          size="sm"
          class="min-h-11"
          :icon-right="ArrowUpRight"
          @click="openEvidence"
        >
          {{ $t('achievements.buttons.evidence') }}
        </BaseButton>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRight } from 'lucide-vue-next'
import type { Achievement } from '@/types/portfolio'
import { achievementEvidenceUrl } from '@/services/achievement'
import { splitContributionLinks } from '@/lib/contributionLinks'
import { linkify } from '@/lib/linkify'
import { safeHref } from '@/lib/safeHref'
import BaseButton from '@/components/ui/BaseButton.vue'
import ExpandableText from '@/components/ui/ExpandableText.vue'

interface Props {
  achievement: Achievement
}

const props = defineProps<Props>()

const { locale } = useI18n()

/**
 * Descriptions are plain text, but a contribution is only useful when its PR
 * and release can be opened. Splitting into segments keeps v-html out of the
 * picture; the anchor href still goes through safeHref.
 */
const contribution = computed(() => {
  if (props.achievement.type !== 'contribution') return null
  const { prose, links } = splitContributionLinks(props.achievement.description ?? '')
  return { segments: linkify(prose), links }
})

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString)
    const dateLocale = locale.value === 'en' ? 'en-US' : 'id-ID'
    // Dates are stored without a time. In local time the first of a month would
    // read as the month before it anywhere west of UTC.
    return date.toLocaleDateString(dateLocale, { year: 'numeric', month: 'long', timeZone: 'UTC' })
  } catch {
    return dateString
  }
}

const openEvidence = () => {
  const url = achievementEvidenceUrl(props.achievement)
  // noopener: the opened document must not get a handle on this tab.
  if (url) window.open(url, '_blank', 'noopener,noreferrer')
}
</script>
