import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/**
 * Fullscreen for the focus stage. Where the browser lacks the API or refuses it
 * (iPhone), `fallback` pins the same element over the page with CSS.
 */
export function useFocusFullscreen(stage: Ref<HTMLElement | null>) {
  const native = ref(false)
  const fallback = ref(false)

  function sync(): void {
    const element = stage.value
    native.value = element !== null && document.fullscreenElement === element
  }

  async function enter(): Promise<void> {
    if (native.value || fallback.value) return

    const element = stage.value
    if (!element || typeof element.requestFullscreen !== 'function') {
      fallback.value = true
      return
    }

    try {
      await element.requestFullscreen()
    } catch {
      // Denied by policy or unsupported: the takeover still fills the view.
      fallback.value = true
    }
    sync()
  }

  async function exit(): Promise<void> {
    fallback.value = false
    if (document.fullscreenElement !== null) {
      try {
        await document.exitFullscreen()
      } catch {
        // Already out.
      }
    }
    sync()
  }

  function onKeydown(event: KeyboardEvent): void {
    // Native fullscreen handles Escape itself; the CSS takeover needs a way out.
    if (event.key === 'Escape' && fallback.value) void exit()
  }

  onMounted(() => {
    document.addEventListener('fullscreenchange', sync)
    document.addEventListener('keydown', onKeydown)
    sync()
  })

  onBeforeUnmount(() => {
    document.removeEventListener('fullscreenchange', sync)
    document.removeEventListener('keydown', onKeydown)
    if (document.fullscreenElement !== null) void document.exitFullscreen().catch(() => {})
  })

  return { native, fallback, enter, exit }
}
