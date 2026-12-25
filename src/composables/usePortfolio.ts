import { ref } from 'vue'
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

const portfolio = ref<Portfolio | null>(snapshot)
const loading = ref(!snapshot)
const error = ref(false)

const MAX_ATTEMPTS = 3

async function load(attempt = 1): Promise<void> {
  // Refresh behind the content that is already there.
  loading.value = !portfolio.value
  error.value = false
  try {
    portfolio.value = await fetchPortfolioData()
  } catch (err) {
    console.error(`Error loading portfolio (attempt ${attempt}/${MAX_ATTEMPTS}):`, err)
    if (attempt < MAX_ATTEMPTS) {
      setTimeout(() => void load(attempt + 1), attempt * 1000)
      return
    }
    // The last known data is still better than an error screen.
    error.value = !portfolio.value
  }
  loading.value = false
}

export function usePortfolio() {
  return { portfolio, loading, error, refresh: () => load() }
}
