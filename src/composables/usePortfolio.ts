import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { localizePortfolio } from '@/lib/localize'
import type { Portfolio } from '@/types/portfolio'
import { fetchPortfolioData } from '@/services/portfolio'

/**
 * Data the page was prerendered with, written by scripts/portfolio/snapshot.ts
 * on every build. The glob matches nothing on a fresh checkout, where `bun run
 * dev` starts empty and shows the skeleton until the API answers.
 */
const [snapshot = null] = Object.values(
  import.meta.glob<Portfolio>('../generated/portfolio.json', { eager: true, import: 'default' }),
)

const data = ref<Portfolio | null>(snapshot)
const loading = ref(!snapshot)
const error = ref(false)

const MAX_ATTEMPTS = 3

async function load(attempt = 1): Promise<void> {
  // Refresh behind the content that is already there.
  loading.value = !data.value
  error.value = false
  try {
    const fresh = await fetchPortfolioData()
    // Mostly what the page already shows; do not draw all of it again.
    if (JSON.stringify(fresh) !== JSON.stringify(data.value)) data.value = fresh
  } catch (err) {
    console.error(`Error loading portfolio (attempt ${attempt}/${MAX_ATTEMPTS}):`, err)
    if (attempt < MAX_ATTEMPTS) {
      setTimeout(() => void load(attempt + 1), attempt * 1000)
      return
    }
    // The last known data is still better than an error screen.
    error.value = !data.value
  }
  loading.value = false
}

/** The portfolio data in the language of the page. */
export function usePortfolio() {
  const { locale } = useI18n()
  const portfolio = computed(() => data.value && localizePortfolio(data.value, locale.value))
  return { portfolio, loading, error, refresh: () => load() }
}
