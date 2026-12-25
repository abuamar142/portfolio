<template>
  <section id="blog-post" class="page-top">
    <div class="wrap pb-20 md:pb-28">
      <router-link
        to="/blogs"
        class="inline-flex min-h-11 items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-3 transition-colors hover:text-base-content"
      >
        <ArrowLeft class="size-4" aria-hidden="true" />
        {{ $t('blog.backToList') }}
      </router-link>

      <LoadingBlock v-if="!post && status === 'loading'" />

      <ErrorState
        v-else-if="!post"
        variant="inline"
        class="mt-8 max-w-[45rem]"
        :message="notFound ? $t('blog.postNotFound') : $t('blog.loadFailed')"
      >
        <BaseButton v-if="!notFound" class="mt-6" variant="outline" size="sm" @click="refresh">
          {{ $t('errors.retry') }}
        </BaseButton>
        <BaseButton v-else class="mt-6" variant="outline" size="sm" to="/blogs">
          {{ $t('blog.backToList') }}
        </BaseButton>
      </ErrorState>

      <article
        v-else
        class="mt-8 grid items-start gap-12 overflow-x-clip lg:grid-cols-[minmax(0,45rem)_minmax(0,15rem)] lg:gap-16"
      >
        <div class="min-w-0">
          <div v-if="post.tags.length" class="flex flex-wrap gap-2">
            <TagChip v-for="tag in post.tags" :key="tag" :tag="tag" />
          </div>

          <h1 class="display-2 mt-4 text-balance text-base-content">{{ post.title }}</h1>

          <p v-if="post.excerpt" class="lead mt-5 max-w-[62ch] text-ink-2">
            {{ post.excerpt }}
          </p>

          <div
            class="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-base-300 pb-6 font-mono text-[11px] uppercase tracking-wider text-ink-3"
          >
            <time :datetime="post.date">{{ formatDateLong(post.date, locale) }}</time>
            <span aria-hidden="true">·</span>
            <span>{{ minutes }} {{ $t('blog.readTime') }}</span>
            <router-link
              v-if="post.en?.title"
              :to="postPath(post, otherLanguage)"
              :lang="otherLanguage"
              :hreflang="otherLanguage"
              class="inline-flex min-h-11 items-center text-voltage-ink underline underline-offset-4"
            >
              {{ $t('blog.otherLanguage') }}
            </router-link>
          </div>

          <ProjectFacts v-if="project" :project="project" class="mt-8" />

          <details v-if="toc.length" class="panel mt-8 p-4 lg:hidden">
            <summary class="cursor-pointer font-mono text-[11px] uppercase tracking-wider text-ink-3">
              {{ $t('blog.contents') }}
            </summary>
            <nav class="mt-3">
              <ul>
                <li v-for="item in toc" :key="item.id" :class="item.level === 3 ? 'pl-4' : ''">
                  <a
                    :href="`#${item.id}`"
                    @click.prevent="$router.push({ hash: `#${item.id}` })"
                    class="flex min-h-11 items-center text-sm leading-snug text-ink-2 transition-colors hover:text-primary"
                  >
                    {{ item.text }}
                  </a>
                </li>
              </ul>
            </nav>
          </details>

          <div ref="bodyRef" class="blog-content mt-10" v-html="contentHtml"></div>

          <PostVote v-if="!isAuthenticated" :key="post.slug" :slug="post.slug" />

          <div
            class="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-base-300 pt-6"
          >
            <BaseButton variant="ghost" size="sm" to="/blogs" :icon-left="ArrowLeft">
              {{ $t('blog.backToList') }}
            </BaseButton>
            <button
              type="button"
              class="btn btn-ghost btn-sm gap-2"
              :aria-label="$t('blog.shareAria')"
              @click="handleShare"
            >
              <Share2 class="size-4" aria-hidden="true" />
              {{ $t('blog.share') }}
            </button>
          </div>

          <section v-if="related.length" class="mt-14" aria-labelledby="related-title">
            <h2 id="related-title" class="label">{{ $t('blog.related') }}</h2>
            <ul class="mt-4 border-t border-base-300">
              <PostRow
                v-for="other in related"
                :key="other.slug"
                :post="other"
                :minutes="readingTime(other.body)"
              />
            </ul>
          </section>
        </div>

        <aside v-if="toc.length" class="sticky top-24 hidden lg:block">
          <p class="label">{{ $t('blog.contents') }}</p>
          <nav class="mt-4 border-t border-base-300 pt-4">
            <ul class="space-y-2.5">
              <li v-for="item in toc" :key="item.id" :class="item.level === 3 ? 'pl-3' : ''">
                <a
                  :href="`#${item.id}`"
                  @click.prevent="$router.push({ hash: `#${item.id}` })"
                  class="block border-l-2 pl-3 text-sm leading-snug transition-colors"
                  :class="
                    activeId === item.id
                      ? 'border-primary text-base-content'
                      : 'border-transparent text-ink-3 hover:border-base-300 hover:text-base-content'
                  "
                  :aria-current="activeId === item.id ? 'location' : undefined"
                >
                  {{ item.text }}
                </a>
              </li>
            </ul>
          </nav>
        </aside>
      </article>
    </div>

    <BaseModal
      :open="showShareModal"
      :close-label="$t('blog.closeAria')"
      labelled-by="share-title"
      box-class="max-w-md"
      initial-focus="#share-url-input"
      @close="closeShareModal"
    >
      <h2 id="share-title" class="font-display text-lg text-base-content">
        {{ $t('blog.shareTitle') }}
      </h2>

      <label
        for="share-url-input"
        class="mt-5 block font-mono text-[11px] uppercase tracking-wider text-ink-3"
      >
        {{ $t('blog.shareLink') }}
      </label>
      <input
        id="share-url-input"
        :value="canonical"
        readonly
        class="input mt-2 h-11 w-full font-mono text-sm"
        @focus="selectAll"
        @click="selectAll"
      />

      <div class="mt-6 flex justify-end gap-2">
        <button type="button" class="btn btn-ghost btn-sm" @click="closeShareModal">
          {{ $t('blog.close') }}
        </button>
        <button
          type="button"
          class="btn btn-sm"
          :class="copied ? 'btn-success' : 'btn-primary'"
          @click="copyLink"
        >
          {{ copied ? $t('blog.copied') : $t('blog.copy') }}
        </button>
      </div>
    </BaseModal>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useHead } from '@unhead/vue'
import { SITE_URL } from '@/site'
import { ArrowLeft, Share2 } from 'lucide-vue-next'
import { useBlogPost } from '@/composables/useBlogPost'
import { useTheme } from '@/composables/useTheme'
import { formatDateLong } from '@/lib/formatDate'
import { highlightCodeBlocks } from '@/lib/shiki'
import { copyText } from '@/lib/clipboard'
import { readingTime } from '@/lib/markdown'
import { localize } from '@/lib/localize'
import { postPath } from '@/lib/postPath'
import { useAuth } from '@/composables/useAuth'
import { relatedPosts } from '@/lib/relatedPosts'
import { usePortfolio } from '@/composables/usePortfolio'
import ProjectFacts from '@/components/ProjectFacts.vue'
import PostVote from '@/components/PostVote.vue'
import PostRow from '@/components/PostRow.vue'
import TagChip from '@/components/ui/TagChip.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ErrorState from '@/components/ui/ErrorState.vue'
import LoadingBlock from '@/components/ui/LoadingBlock.vue'

const route = useRoute()
const { locale } = useI18n()
const slug = computed(() => route.params.slug as string)
const { post, posts, status, refresh, minutes, contentHtml, toc } = useBlogPost(slug)
const related = computed(() =>
  post.value && posts.value
    ? relatedPosts(post.value, posts.value, 3).map((other) => localize(other, locale.value))
    : [],
)

const router = useRouter()
const otherLanguage = computed(() => (locale.value === 'en' ? 'id' : 'en'))
// The address follows the language, so that it can be shared as it is read.
watch(
  [locale, post],
  () => {
    if (!post.value) return
    const path = postPath(post.value, locale.value)
    if (path !== route.path) void router.replace({ path, hash: route.hash })
  },
  { immediate: true },
)

// The owner's own opinion is not feedback.
const { isAuthenticated } = useAuth()

const { portfolio } = usePortfolio()
/** Set when the post is the story of a project. */
const project = computed(() =>
  portfolio.value?.projects.find(({ storySlug }) => storySlug && storySlug === slug.value),
)

/** Only the API can tell: a new post is not in the build yet. */
const notFound = computed(() => !post.value && status.value === 'ready')

/** The heading the reader is inside; the desktop table of contents marks it. */
const activeId = ref('')
let observer: IntersectionObserver | null = null

function disconnectObserver() {
  observer?.disconnect()
  observer = null
}

watch(
  toc,
  async (items) => {
    disconnectObserver()
    if (!items.length || typeof IntersectionObserver === 'undefined') return
    // The heading ids live inside the v-html body, so they only exist after
    // Vue has rendered it.
    await nextTick()

    // A band near the top of the viewport decides the active heading, so a
    // short section still wins while it is the one being read.
    observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length) activeId.value = visible[0]!.target.id
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
    )
    for (const { id } of items) {
      const heading = document.getElementById(id)
      if (heading) observer.observe(heading)
    }
  },
  { immediate: true },
)

onBeforeUnmount(disconnectObserver)

const canonical = computed(() => new URL(route.path, SITE_URL).href)
/** Drawn for every post by scripts/og. */
const english = computed(() => locale.value === 'en' && !!post.value?.en?.title)
const shareImage = computed(
  () => `${SITE_URL}/og/${english.value ? 'en/' : ''}${slug.value}.png`,
)

useHead({
  title: computed(() => post.value?.title ?? 'Blog Post'),
  meta: computed(() => [
    // An unknown slug is still served with HTTP 200, so the page keeps itself
    // out of the index.
    ...(post.value ? [{ property: 'og:image', content: shareImage.value }] : []),
    ...(notFound.value ? [{ name: 'robots', content: 'noindex,nofollow' }] : []),
    { name: 'description', content: post.value?.excerpt || 'Blog post by Abu Amar' },
    { property: 'og:title', content: `${post.value?.title ?? 'Blog Post'} - Abu Amar` },
    { property: 'og:description', content: post.value?.excerpt || 'Blog post by Abu Amar' },
    { property: 'og:type', content: 'article' },
  ]),
  link: computed(() =>
    post.value?.en?.title
      ? [
          { rel: 'alternate', hreflang: 'id', href: SITE_URL + postPath(post.value, 'id') },
          { rel: 'alternate', hreflang: 'en', href: SITE_URL + postPath(post.value, 'en') },
          { rel: 'alternate', hreflang: 'x-default', href: SITE_URL + postPath(post.value, 'id') },
        ]
      : [],
  ),
  script: computed(() => {
    if (!post.value) return []
    return [
      {
        type: 'application/ld+json',
        textContent: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.value.title,
          description: post.value.excerpt,
          datePublished: post.value.date,
          inLanguage: english.value ? 'en' : 'id-ID',
          image: shareImage.value,
          author: { '@type': 'Person', name: 'M. Abu Amar Al Badawi' },
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonical.value },
        }),
      },
    ]
  }),
})

const showShareModal = ref(false)
const copied = ref(false)

function closeShareModal() {
  showShareModal.value = false
  copied.value = false
}

async function copyLink() {
  if (!(await copyText(canonical.value))) return
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}

/** Phones get the system share sheet, everything else a dialog with the link. */
async function handleShare() {
  const data = { title: post.value?.title, text: post.value?.excerpt, url: canonical.value }
  if (
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) &&
    'share' in navigator &&
    (navigator.canShare?.(data) ?? true)
  ) {
    try {
      await navigator.share(data)
      return
    } catch (e: unknown) {
      if (e instanceof Error && e.name === 'AbortError') return
    }
  }
  showShareModal.value = true
}

function selectAll(e: Event) {
  ;(e.target as HTMLInputElement).select()
}

// Code is coloured in the browser: the grammars are lazy chunks, and the
// prerendered blocks stay readable without them. A theme flip paints again,
// because Shiki writes the colours into the markup.
const { isDark } = useTheme()
const bodyRef = ref<HTMLElement | null>(null)

function paintCode() {
  if (bodyRef.value) void highlightCodeBlocks(bodyRef.value, isDark.value)
}

onMounted(paintCode)
watch([isDark, contentHtml], paintCode, { flush: 'post' })
</script>
