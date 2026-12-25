import type { Portfolio } from '@/types/portfolio'
import client from '@/services/client'
import { fetchAchievements } from '@/services/achievement'
import { parseProfile } from '@/lib/portfolioPayload'

export async function fetchPortfolioData(): Promise<Portfolio> {
  const [profile, achievements] = await Promise.all([client.get('/profile'), fetchAchievements()])
  return { ...parseProfile(profile.data), achievements }
}
