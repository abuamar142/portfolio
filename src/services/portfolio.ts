import { isAxiosError } from 'axios'
import type { Portfolio } from '@/types/portfolio'
import client from '@/services/client'
import { fetchAchievements } from '@/services/achievement'
import { parseProfile } from '@/lib/portfolioPayload'

const API_ENDPOINT = '/profile'

/**
 * Portfolio data (identity, skills, experiences, projects, education) now
 * comes from portfolio-service instead of the Payload CMS.
 *
 * Achievements are a separate call: they moved to Postgres earlier (2026-09-27)
 * and live at /achievements, not inside the profile payload.
 */
export async function fetchPortfolioData(): Promise<Portfolio> {
  try {
    const [profile, achievements] = await Promise.all([
      client.get(API_ENDPOINT),
      fetchAchievements(),
    ])

    return { ...parseProfile(profile.data), achievements }
  } catch (error: unknown) {
    const axiosError = isAxiosError(error) ? error : null
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    console.error('portfolio fetch failed:', {
      message: errorMessage,
      code: axiosError?.code,
      status: axiosError?.response?.status,
      url: axiosError?.config?.url,
      baseURL: axiosError?.config?.baseURL,
    })

    if (axiosError?.code === 'ENOTFOUND' || axiosError?.code === 'ECONNREFUSED') {
      throw new Error(
        `Cannot connect to backend server at ${client.defaults.baseURL}. Please check if the backend is running.`,
      )
    }

    if (axiosError?.code === 'ECONNABORTED') {
      throw new Error('Request timeout. The backend server took too long to respond.')
    }

    if (axiosError?.response?.status === 404) {
      throw new Error(
        `API endpoint not found: ${API_ENDPOINT}. Please check the backend API configuration.`,
      )
    }

    if (axiosError?.response?.status === 500) {
      throw new Error('Backend server error. Please try again later.')
    }

    if (
      axiosError?.response?.status &&
      axiosError.response.status >= 400 &&
      axiosError.response.status < 500
    ) {
      throw new Error(
        `Client error (${axiosError.response.status}): ${axiosError.response.statusText}`,
      )
    }

    throw new Error(`Failed to fetch portfolio data: ${errorMessage}`)
  }
}
