<template>
  <div>
    <p :id="textId" ref="text" :class="[textClass, expanded ? '' : clamp]"><slot /></p>
    <!-- Negative margin: a 44px target without 44px of extra height. -->
    <button
      v-if="expanded || overflowing"
      type="button"
      class="-my-2 inline-flex min-h-11 items-center font-sans text-[13px] font-medium text-voltage-ink underline underline-offset-4"
      :class="{ 'md:hidden': !always }"
      :aria-expanded="expanded"
      :aria-controls="textId"
      @click="toggle"
    >
      {{ expanded ? $t('common.showLess') : $t('common.showMore') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'
import { animateHeight } from '@/motion/features'

/**
 * Prose clamped on phones, where one long description can fill the screen.
 * From `md` up the full text shows, unless `always` keeps the clamp. The toggle
 * appears only when the clamp really hides something, which depends on width and
 * font, so it is measured rather than guessed from the character count.
 */
const CLAMP = {
  3: { phone: 'max-md:line-clamp-3', always: 'line-clamp-3' },
  4: { phone: 'max-md:line-clamp-4', always: 'line-clamp-4' },
} as const

const props = defineProps<{
  lines: keyof typeof CLAMP
  textClass?: string
  /** Clamp on every screen size, not just phones. */
  always?: boolean
}>()

const clamp = computed(() => CLAMP[props.lines][props.always ? 'always' : 'phone'])

const textId = `text-${useId()}`
const text = useTemplateRef<HTMLParagraphElement>('text')
const expanded = ref(false)
const overflowing = ref(false)
let animating = false

let observer: ResizeObserver | null = null

function measure() {
  if (!text.value || expanded.value || animating) return
  overflowing.value = text.value.scrollHeight > text.value.clientHeight + 1
}

async function toggle() {
  const el = text.value
  if (!el || animating) return
  const from = el.offsetHeight
  expanded.value = !expanded.value
  animating = true
  await nextTick()
  await animateHeight(el, from, el.offsetHeight)
  animating = false
}

onMounted(() => {
  if (!text.value || !('ResizeObserver' in window)) return
  observer = new ResizeObserver(measure)
  observer.observe(text.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>
