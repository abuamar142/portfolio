import client from '@/services/client'
import { getStoredToken } from '@/composables/useAuth'

interface VisitCount {
  name: string
  views: number
}

export interface VisitStats {
  /** The last 30 days, oldest first. */
  daily: { day: string; visitors: number; views: number }[]
  pages: VisitCount[]
  sources: VisitCount[]
}

/**
 * Count an opened page or CV. The service keeps daily totals only: no cookie, no
 * IP address. Signed in means the owner, whose own visits would skew them.
 */
export function countVisit(path: string, source = '') {
  if (!import.meta.env.PROD || getStoredToken()) return
  // A string body needs no CORS preflight, and a beacon survives leaving the page.
  navigator.sendBeacon(`${client.defaults.baseURL}/visits`, JSON.stringify({ path, source }))
}

/** Host of the site the visitor came from; empty for a direct or internal visit. */
export function visitSource(referrer = document.referrer): string {
  if (!URL.canParse(referrer)) return ''
  const { hostname } = new URL(referrer)
  return hostname === location.hostname ? '' : hostname
}

export async function fetchVisits(): Promise<VisitStats> {
  const { data } = await client.get('/visits')
  return data.data
}
