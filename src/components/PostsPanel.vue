<template>
  <section :id="news ? 'news' : undefined" class="mt-10">
    <div class="mb-4 flex items-center justify-between">
      <h2 class="display-2">
        {{ $t(news ? 'dashboard.posts.newsTitle' : 'dashboard.posts.title') }}
      </h2>
      <button v-if="!news" class="btn btn-primary btn-sm" @click="edit(null)">
        <Plus :size="16" /> {{ $t('dashboard.posts.createTitle') }}
      </button>
    </div>

    <p v-if="news" class="mb-4 text-sm text-ink-3">{{ $t('dashboard.posts.newsHint') }}</p>

    <ErrorState v-if="failed" variant="inline" :message="$t('dashboard.posts.loadFailed')">
      <BaseButton class="mt-6" variant="outline" size="sm" @click="load">
        {{ $t('errors.retry') }}
      </BaseButton>
    </ErrorState>
    <LoadingBlock v-else-if="!posts" />
    <div v-else class="panel">
      <div
        v-for="post in visible"
        :key="post.id"
        class="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-base-300 p-4 first:border-t-0"
      >
        <div class="min-w-0 flex-1 max-sm:basis-full">
          <p class="font-medium sm:truncate">{{ post.title }}</p>
          <p class="mt-1 flex items-center gap-2 text-xs text-ink-4">
            <span class="badge badge-sm" :class="state(post) === 'live' ? 'badge-success' : 'badge-ghost'">
              {{ $t(`dashboard.posts.${state(post)}`) }}
            </span>
            {{ formatDateShort(post.date, locale) }}
            <span v-if="post.en?.title">· ID, EN</span>
            <span
              v-if="post.helpful || post.unhelpful"
              class="flex items-center gap-1"
              :aria-label="$t('dashboard.posts.votes', { yes: post.helpful, no: post.unhelpful })"
            >
              <ThumbsUp :size="12" aria-hidden="true" /> {{ post.helpful }}
              <ThumbsDown :size="12" class="ml-1" aria-hidden="true" /> {{ post.unhelpful }}
            </span>
          </p>
        </div>
        <div class="flex shrink-0 gap-1 max-sm:-ml-3.5">
          <router-link
            v-if="state(post) === 'live'"
            :to="news ? `/news#${post.date}` : `/blogs/${post.slug}`"
            class="btn btn-ghost btn-sm"
          >
            {{ $t('dashboard.posts.view') }}
          </router-link>
          <button
            v-else-if="news"
            class="btn btn-ghost btn-sm"
            :disabled="publishing"
            @click="publish(post)"
          >
            {{ $t('dashboard.posts.publishNow') }}
          </button>
          <button class="btn btn-ghost btn-sm" @click="edit(post)">{{ $t('dashboard.edit') }}</button>
          <button class="btn btn-ghost btn-sm text-error" @click="pendingDelete = post">
            {{ $t('dashboard.delete') }}
          </button>
        </div>
      </div>
      <p v-if="!posts.length" class="p-4 text-sm text-ink-4">{{ $t('dashboard.empty') }}</p>
    </div>
    <div v-if="posts && posts.length > MAX_POSTS" class="mt-4 flex justify-center">
      <BaseButton variant="ghost" size="sm" class="min-h-11" @click="showAll = !showAll">
        {{ showAll ? $t('common.showLess') : $t('dashboard.showAll', { n: posts.length }) }}
      </BaseButton>
    </div>

    <PostFormModal :show="editing" :post="editingPost" @close="editing = false" @saved="load" />
    <ConfirmModal
      :open="!!pendingDelete"
      :title="$t('dashboard.posts.deleteConfirm', { title: pendingDelete?.title })"
      :busy="deleting"
      @confirm="remove"
      @cancel="pendingDelete = null"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { Plus, ThumbsDown, ThumbsUp } from 'lucide-vue-next'
import PostFormModal from '@/components/PostFormModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ConfirmModal from '@/components/ui/ConfirmModal.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import LoadingBlock from '@/components/ui/LoadingBlock.vue'
import { useToast } from '@/composables/useToast'
import { formatDateShort, localDay } from '@/lib/formatDate'
import { deletePost, fetchAllPosts, updatePost } from '@/services/post'
import type { Post, PostWithVotes } from '@/types/post'

/** The daily digests instead of the blog posts. */
const props = defineProps<{ news?: boolean }>()

const MAX_POSTS = 5

const { t, locale } = useI18n()
const toast = useToast()

const posts = shallowRef<PostWithVotes[] | null>(null)
const failed = ref(false)
const showAll = ref(false)
const visible = computed(() => (showAll.value ? posts.value : posts.value?.slice(0, MAX_POSTS)))

async function load() {
  failed.value = false
  try {
    const kind = props.news ? 'news' : 'article'
    posts.value = (await fetchAllPosts()).filter((post) => post.kind === kind)
  } catch {
    failed.value = true
  }
}
void load()

function state(post: Post): 'live' | 'scheduled' | 'draft' {
  if (!post.published) return 'draft'
  return post.date > localDay() ? 'scheduled' : 'live'
}

const editing = ref(false)
const editingPost = shallowRef<Post | null>(null)
function edit(post: Post | null) {
  editingPost.value = post
  editing.value = true
}

const publishing = ref(false)
async function publish(post: Post) {
  publishing.value = true
  try {
    await updatePost(post.id, { ...post, published: true })
    toast.success(t('dashboard.posts.publishedToast'))
    await load()
  } catch {
    toast.error(t('dashboard.posts.saveFailed'))
  } finally {
    publishing.value = false
  }
}

const pendingDelete = shallowRef<Post | null>(null)
const deleting = ref(false)
async function remove() {
  if (!pendingDelete.value) return
  deleting.value = true
  try {
    await deletePost(pendingDelete.value.id)
    toast.success(t('dashboard.posts.deletedToast'))
    await load()
  } catch {
    toast.error(t('dashboard.posts.deleteFailed'))
  } finally {
    deleting.value = false
    pendingDelete.value = null
  }
}
</script>
