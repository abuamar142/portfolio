<template>
  <div
    class="mt-14 flex min-h-11 flex-wrap items-center gap-x-4 gap-y-2 border-t border-base-300 pt-6"
    role="status"
  >
    <template v-if="!voted">
      <p class="font-sans text-sm font-medium">{{ $t('blog.vote.question') }}</p>
      <div class="flex gap-2">
        <button
          v-for="helpful in [true, false]"
          :key="String(helpful)"
          type="button"
          class="btn btn-outline btn-sm min-h-11 gap-2"
          :disabled="sending"
          @click="vote(helpful)"
        >
          <component :is="helpful ? ThumbsUp : ThumbsDown" class="size-4" aria-hidden="true" />
          {{ $t(helpful ? 'blog.vote.yes' : 'blog.vote.no') }}
        </button>
      </div>
    </template>
    <p v-else class="font-sans text-sm">
      {{ $t('blog.vote.thanks') }}
      <router-link
        v-if="voted === 'no'"
        to="/feedback"
        class="text-voltage-ink underline underline-offset-4"
      >
        {{ $t('blog.vote.feedback') }}
      </router-link>
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ThumbsDown, ThumbsUp } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'
import { votePost } from '@/services/post'

const props = defineProps<{ slug: string }>()

type Vote = 'yes' | 'no'

const { t } = useI18n()
const toast = useToast()

// Remembered in this browser, so the question does not come back.
const storageKey = `post-vote:${props.slug}`
const voted = ref(storedVote())
const sending = ref(false)

function storedVote(): Vote | null {
  try {
    return localStorage.getItem(storageKey) as Vote | null
  } catch {
    return null
  }
}

async function vote(helpful: boolean) {
  sending.value = true
  try {
    await votePost(props.slug, helpful)
    voted.value = helpful ? 'yes' : 'no'
  } catch {
    toast.error(t('blog.vote.failed'))
    return
  } finally {
    sending.value = false
  }
  try {
    localStorage.setItem(storageKey, voted.value)
  } catch {
    // Storage can be blocked; the service still counts one vote a day.
  }
}
</script>
