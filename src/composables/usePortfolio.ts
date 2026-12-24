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
const error = ref<string | null>(null)
let loadPromise: Promise<void> | null = null

export function usePortfolio() {
  const loadPortfolio = async (retryCount = 0) => {
    if (loadPromise && !retryCount) {
      return loadPromise
    }

    const maxRetries = 3

    loadPromise = (async () => {
      try {
        // Refresh behind the content that is already there.
        loading.value = !portfolio.value
        error.value = null
        portfolio.value = await fetchPortfolioData()
      } catch (err) {
        console.error(`Error loading portfolio (attempt ${retryCount + 1}/${maxRetries}):`, err)

        if (retryCount < maxRetries - 1) {
          loadPromise = null // Reset promise for retry
          setTimeout(
            () => {
              loadPortfolio(retryCount + 1)
            },
            (retryCount + 1) * 1000,
          )
          return
        }

        // The last known data is still better than an error screen.
        if (!portfolio.value) {
          error.value = err instanceof Error ? err.message : 'Failed to load portfolio data'
        }
      } finally {
        if (retryCount >= maxRetries - 1 || portfolio.value) {
          loading.value = false
        }
      }
    })()

    return loadPromise
  }

  return {
    portfolio,
    loading,
    error,
    refresh: () => {
      loadPromise = null // Reset promise to allow new request
      return loadPortfolio()
    },
  }
}
