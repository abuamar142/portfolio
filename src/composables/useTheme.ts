import { ref, onMounted } from 'vue'
import { crossfade } from '@/motion/viewTransition'

type ThemeMode = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'portfolio-theme'
const VALID_MODES: ThemeMode[] = ['light', 'dark', 'system']
const DARK_ATTR = 'portfolio-dark'
const LIGHT_BG = '#f3f4ef'
const DARK_BG = '#14161a'

/** Shared by every component that shows or follows the theme. */
const mode = ref<ThemeMode>('system')
/** The theme on screen, with `system` resolved. */
const isDark = ref(false)
let watching = false

function resolveDark(): boolean {
  return (
    mode.value === 'dark' ||
    (mode.value === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  )
}

function apply(): void {
  const dark = resolveDark()
  isDark.value = dark
  const root = document.documentElement
  if (dark) root.setAttribute('data-theme', DARK_ATTR)
  else root.removeAttribute('data-theme')
  root.style.colorScheme = dark ? 'dark' : 'light'
  root.style.setProperty('--prep-bg', dark ? DARK_BG : LIGHT_BG)
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute('content', dark ? 'dark' : 'light')
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? DARK_BG : LIGHT_BG)
}

function set(next: ThemeMode): void {
  mode.value = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {}
  if (resolveDark() === isDark.value) apply()
  else crossfade(apply)
}

/** system -> light -> dark -> system */
function cycle(): void {
  set(mode.value === 'system' ? 'light' : mode.value === 'light' ? 'dark' : 'system')
}

export function useTheme() {
  // Storage is read after mount, not at setup, so prerendered markup hydrates.
  onMounted(() => {
    if (!watching) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored && VALID_MODES.includes(stored as ThemeMode)) mode.value = stored as ThemeMode
      } catch {}
      window
        .matchMedia('(prefers-color-scheme: dark)')
        .addEventListener('change', () => mode.value === 'system' && apply())
      watching = true
    }
    apply()
  })

  return { mode, isDark, cycle, set }
}
