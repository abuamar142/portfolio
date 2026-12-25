import axios, { isAxiosError } from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { getStoredToken, getStoredRefreshToken, setTokens, emitAuthFailed } from '@/composables/useAuth'

const API_BASE = import.meta.env.VITE_PORTFOLIO_API_URL || 'https://portfolio.abuamar.online'
const AUTH_URL = import.meta.env.VITE_AUTH_URL || 'https://auth.abuamar.online'

const client = axios.create({
  baseURL: `${API_BASE}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

/** No interceptors here: a refresh that answers 401 must not trigger a refresh. */
export const authClient = axios.create({
  baseURL: `${AUTH_URL}/api/v1`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

client.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

/** Shared by concurrent 401s: each refresh revokes the token it used. */
let refreshPromise: Promise<void> | null = null

async function refreshAccessToken(): Promise<void> {
  const refreshToken = getStoredRefreshToken()
  try {
    const { data } = await authClient.post('/auth/refresh', { refresh_token: refreshToken })
    const access = data?.data?.access_token
    if (!access) throw new Error('refresh response missing access_token')
    // Signed out in the meantime: storing the pair would bring the session back.
    if (!getStoredRefreshToken()) throw new Error('signed out during refresh')
    setTokens(access, data.data.refresh_token || '')
  } catch (error) {
    // Another tab used the token first; its new pair is already in storage.
    const stored = getStoredRefreshToken()
    if (stored && stored !== refreshToken) return
    // Only a refusal ends the session. A timeout or a 502 says nothing about it.
    if (stored && isAxiosError(error) && error.response?.status === 401) emitAuthFailed()
    throw error
  }
}

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined
    if (
      error.response?.status !== 401 ||
      !config ||
      config._retried ||
      !getStoredRefreshToken()
    ) {
      return Promise.reject(error)
    }

    config._retried = true
    refreshPromise ??= refreshAccessToken().finally(() => {
      refreshPromise = null
    })
    try {
      await refreshPromise
    } catch {
      return Promise.reject(error)
    }
    return client.request(config)
  },
)

export default client
