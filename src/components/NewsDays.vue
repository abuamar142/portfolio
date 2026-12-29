<template>
  <!-- The bottom border lies over the first digest's top border until the row sticks. -->
  <nav
    v-if="dates.length > 1"
    data-sticky-row
    class="sticky top-(--header-h) z-10 -mb-px border-b border-base-300 bg-base-100"
    :aria-label="$t('news.jump')"
  >
    <!-- Always one row, since it covers the text below: swiped on small screens,
         squeezed to fit 31 days on large ones. -->
    <ul
      ref="rail"
      class="relative -mx-5 flex gap-2 overflow-x-auto px-5 py-2 [scrollbar-width:none] motion-safe:scroll-smooth lg:mx-0 lg:gap-1 lg:overflow-visible lg:px-0"
    >
      <li v-for="date in dates" :key="date" class="min-w-11 max-w-11 flex-1 lg:min-w-0">
        <!-- Not a router-link: it ignores the hash and would mark every day as current. -->
        <a
          :href="`#${date}`"
          :aria-label="formatDateLong(date, $i18n.locale)"
          :aria-current="date === current ? 'location' : undefined"
          class="chip min-h-11 w-full justify-center px-0 transition-colors"
          :class="
            date === current ? 'chip-accent' : 'hover:border-ink-4 hover:text-base-content'
          "
          @click.prevent="$router.push({ hash: `#${date}` })"
        >
          {{ Number(date.slice(8)) }}
        </a>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { formatDateLong } from '@/lib/formatDate'

const props = defineProps<{
  /** YYYY-MM-DD, in the order of the digests on the page. */
  dates: string[]
}>()

const rail = useTemplateRef<HTMLUListElement>('rail')

/** The day being read, '' above the first one. */
const current = ref('')
let observer: IntersectionObserver | null = null

function followReader() {
  observer?.disconnect()
  current.value = ''
  if (typeof IntersectionObserver === 'undefined') return

  const visible = new Set<string>()
  observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target.id)
        else visible.delete(target.id)
      }
      const first = props.dates.find((date) => visible.has(date))
      if (first) current.value = first
      // Nothing in the band: back above the list, or past its end, where the
      // last day stays marked.
      else if (entries.some(({ boundingClientRect }) => boundingClientRect.top > 0)) {
        current.value = ''
      }
    },
    // From just below where a jump lands to the middle of the screen.
    { rootMargin: '-160px 0px -50% 0px' },
  )
  for (const date of props.dates) {
    const digest = document.getElementById(date)
    if (digest) observer.observe(digest)
  }
}

onMounted(followReader)
// By value: every refresh brings a new array, mostly with the same days.
watch(() => props.dates.join(), followReader, { flush: 'post' })
onBeforeUnmount(() => observer?.disconnect())

// Keep the marked day in the middle of the row where it is swiped.
watch(
  current,
  () => {
    const day = rail.value?.querySelector<HTMLElement>('[aria-current]')?.parentElement
    if (!rail.value) return
    rail.value.scrollLeft = day
      ? day.offsetLeft - (rail.value.clientWidth - day.offsetWidth) / 2
      : 0
  },
  { flush: 'post' },
)
</script>
