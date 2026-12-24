<template>
  <div>
    <p :id="textId" ref="text" :class="[textClass, expanded ? '' : CLAMP[lines]]"><slot /></p>
    <!-- Negative margin: a 44px target without 44px of extra height. -->
    <button
      v-if="expanded || overflowing"
      type="button"
      class="-my-2 inline-flex min-h-11 items-center font-sans text-[13px] font-medium text-voltage-ink underline underline-offset-4 md:hidden"
      :aria-expanded="expanded"
      :aria-controls="textId"
      @click="expanded = !expanded"
    >
      {{ expanded ? $t('common.showLess') : $t('common.showMore') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef } from 'vue'

/**
 * Prose clamped on phones, where one long description can fill the screen.
 * From `md` up the full text always shows. The toggle appears only when the
 * clamp really hides something, which depends on width and font, so it is
 * measured rather than guessed from the character count.
 */
const CLAMP = {
  3: 'max-md:line-clamp-3',
  4: 'max-md:line-clamp-4',
} as const

defineProps<{
  lines: keyof typeof CLAMP
  textClass?: string
}>()

const textId = `text-${useId()}`
const text = useTemplateRef<HTMLParagraphElement>('text')
const expanded = ref(false)
const overflowing = ref(false)

let observer: ResizeObserver | null = null

onMounted(() => {
  if (!text.value || !('ResizeObserver' in window)) return
  observer = new ResizeObserver(([entry]) => {
    if (!entry || expanded.value) return
    overflowing.value = entry.target.scrollHeight > entry.target.clientHeight + 1
  })
  observer.observe(text.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>
