<template>
  <Teleport to="body">
    <dialog
      ref="dialogRef"
      :class="['modal', open ? 'modal-open' : '']"
      :aria-labelledby="labelledBy"
      aria-modal="true"
      tabindex="-1"
      data-lenis-prevent
      @click.self="requestClose"
    >
      <div class="modal-box overscroll-contain" :class="boxClass">
        <button
          type="button"
          :aria-label="closeLabel"
          class="modal-close btn btn-circle btn-ghost absolute right-2 top-2"
          @click="requestClose"
        >
          <X :size="16" aria-hidden="true" />
        </button>
        <slot />
      </div>
      <div class="modal-backdrop" @click="requestClose" />
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import { lockSmoothScroll } from '@/motion/smoothScroll'

const props = defineProps<{
  open: boolean
  boxClass?: string
  /** id of the element that names this dialog, for aria-labelledby. */
  labelledBy?: string
  /** Accessible name for the close button — pass a translated string. */
  closeLabel: string
  /** Selector inside the dialog; defaults to the first focusable, the close button. */
  initialFocus?: string
}>()

const emit = defineEmits<{ close: [] }>()

const dialogRef = ref<HTMLDialogElement | null>(null)
let previouslyFocused: HTMLElement | null = null

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

function focusable(): HTMLElement[] {
  const root = dialogRef.value
  if (!root) return []
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') return false
    // `offsetParent` can be null for a visible control inside a positioned
    // ancestor, so it is only the fallback.
    if (typeof el.checkVisibility === 'function') {
      return el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true })
    }
    return el.offsetParent !== null || el === document.activeElement
  })
}

function requestClose() {
  emit('close')
}

// The dialog opens with the `modal-open` class, not `showModal()`, so neither
// Escape nor focus containment is native.
function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault()
    requestClose()
    return
  }
  if (e.key !== 'Tab') return
  const root = dialogRef.value
  if (!root) return
  const items = focusable()
  if (items.length === 0) {
    e.preventDefault()
    root.focus()
    return
  }
  const first = items[0]
  const last = items[items.length - 1]
  const active = document.activeElement as HTMLElement | null

  if (e.shiftKey) {
    if (active === first || !root.contains(active)) {
      e.preventDefault()
      last.focus()
    }
    return
  }
  if (active === last || !root.contains(active)) {
    e.preventDefault()
    first.focus()
  }
}

function lockScroll(lock: boolean) {
  document.documentElement.style.overflow = lock ? 'hidden' : ''
  lockSmoothScroll(lock)
}

function setInert(inert: boolean) {
  document.getElementById('app')?.toggleAttribute('inert', inert)
}

function activate() {
  // The immediate watch also runs during prerender.
  if (typeof document === 'undefined') return
  // Capture the trigger BEFORE inert (which can blur it) and before we move
  // focus into the dialog.
  if (!previouslyFocused) {
    const el = document.activeElement as HTMLElement | null
    previouslyFocused = el && el !== document.body ? el : null
  }
  lockScroll(true)
  setInert(true)
  document.addEventListener('keydown', handleKeydown)
  nextTick(() => {
    const custom = props.initialFocus
      ? dialogRef.value?.querySelector<HTMLElement>(props.initialFocus)
      : null
    ;(custom ?? focusable()[0] ?? dialogRef.value)?.focus()
  })
}

function deactivate() {
  document.removeEventListener('keydown', handleKeydown)
  lockScroll(false)
  setInert(false)
  // Return focus to whatever opened the dialog. Do this after clearing
  // `inert`, otherwise focusing an element inside #app is a no-op.
  const target = previouslyFocused
  previouslyFocused = null
  if (target && document.contains(target)) {
    nextTick(() => target.focus({ preventScroll: true }))
  }
}

watch(
  () => props.open,
  (isOpen, wasOpen) => {
    if (isOpen) activate()
    // Not on mount: a closed dialog must not unlock the page behind an open one.
    else if (wasOpen) deactivate()
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (props.open) deactivate()
})
</script>

<style scoped>
/* 44px on touch pointers (WCAG 2.5.8). */
.modal-close {
  width: 2rem;
  height: 2rem;
}
@media (pointer: coarse) {
  .modal-close {
    width: 2.75rem;
    height: 2.75rem;
  }
}
</style>
