import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import client, { authClient } from '@/services/client'
import {
  emitAuthFailed,
  getStoredRefreshToken,
  getStoredToken,
  onAuthFailed,
  runAuthIntent,
  setTokens,
  useAuth,
} from '@/composables/useAuth'

describe('useAuth', () => {
  beforeEach(() => {
    localStorage.clear()
    const { logout } = useAuth()
    logout()
  })

  it('persists the access token on setTokens', () => {
    setTokens('access-123', 'refresh-456')
    expect(localStorage.getItem('portfolio_access_token')).toBe('access-123')
    expect(localStorage.getItem('portfolio_refresh_token')).toBe('refresh-456')
    expect(getStoredToken()).toBe('access-123')
    expect(getStoredRefreshToken()).toBe('refresh-456')
  })

  it('keeps the previous refresh token when none is supplied', () => {
    setTokens('a1', 'r1')
    // A refresh response that omits the refresh token must not wipe it.
    setTokens('a2', '')
    expect(getStoredToken()).toBe('a2')
    expect(getStoredRefreshToken()).toBe('r1')
  })

  it('marks the session authenticated only with both token and user', () => {
    const { isAuthenticated, storeUser } = useAuth()
    setTokens('a', 'r')
    expect(isAuthenticated.value).toBe(false)
    storeUser({ id: 'u1', email: 'abuamar.albadawi@gmail.com', username: 'abuamar', display_name: 'Abu Amar' })
    expect(isAuthenticated.value).toBe(true)
  })

  it('clears token, refresh token and user on logout', () => {
    const { isAuthenticated, storeUser, logout } = useAuth()
    setTokens('a', 'r')
    storeUser({ id: 'u1', email: 'x@y.z', username: 'x', display_name: 'X' })
    expect(isAuthenticated.value).toBe(true)

    logout()
    expect(getStoredToken()).toBe('')
    expect(getStoredRefreshToken()).toBe('')
    expect(localStorage.getItem('portfolio_user')).toBeNull()
    expect(isAuthenticated.value).toBe(false)
  })

  it('notifies subscribers when a refresh fails, and can unsubscribe', () => {
    let calls = 0
    const off = onAuthFailed(() => calls++)
    emitAuthFailed()
    expect(calls).toBe(1)
    off()
    emitAuthFailed()
    expect(calls).toBe(1)
  })

  it('runs a queued intent once, and drops it when the dialog is dismissed', () => {
    const { openAuth, closeAuth } = useAuth()
    const intent = vi.fn()
    openAuth(intent)
    closeAuth()
    runAuthIntent()
    expect(intent).not.toHaveBeenCalled()

    openAuth(intent)
    runAuthIntent()
    runAuthIntent()
    expect(intent).toHaveBeenCalledTimes(1)
  })
})

describe('refresh after a 401', () => {
  const adapters = { api: client.defaults.adapter, auth: authClient.defaults.adapter }
  let authFailures = 0
  let off: () => void

  const answer = (config: InternalAxiosRequestConfig, status: number, data: unknown = {}) => {
    const response = { status, data, statusText: '', headers: {}, config }
    if (status < 400) return Promise.resolve(response)
    return Promise.reject(new AxiosError('failed', undefined, config, null, response))
  }

  beforeEach(() => {
    localStorage.clear()
    setTokens('old', 'r1')
    authFailures = 0
    off = onAuthFailed(() => authFailures++)
    client.defaults.adapter = (config) =>
      answer(config, config.headers.Authorization === 'Bearer new' ? 200 : 401)
  })

  afterEach(() => {
    off()
    client.defaults.adapter = adapters.api
    authClient.defaults.adapter = adapters.auth
  })

  it('refreshes once for concurrent requests and repeats them', async () => {
    let refreshes = 0
    authClient.defaults.adapter = (config) => {
      refreshes++
      return answer(config, 200, { data: { access_token: 'new', refresh_token: 'r2' } })
    }
    const responses = await Promise.all([client.get('/a'), client.get('/b')])
    expect(responses.map((response) => response.status)).toEqual([200, 200])
    expect(refreshes).toBe(1)
    expect(getStoredRefreshToken()).toBe('r2')
  })

  it('ends the session once when the refresh token is refused', async () => {
    authClient.defaults.adapter = (config) => answer(config, 401)
    await Promise.allSettled([client.get('/a'), client.get('/b')])
    expect(authFailures).toBe(1)
  })

  it('keeps the session when the auth service is down', async () => {
    authClient.defaults.adapter = (config) => answer(config, 502)
    await expect(client.get('/a')).rejects.toThrow()
    expect(authFailures).toBe(0)
    expect(getStoredRefreshToken()).toBe('r1')
  })

  it('takes the new tokens when another tab refreshed first', async () => {
    authClient.defaults.adapter = (config) => {
      localStorage.setItem('portfolio_access_token', 'new')
      localStorage.setItem('portfolio_refresh_token', 'r2')
      return answer(config, 401)
    }
    expect((await client.get('/a')).status).toBe(200)
    expect(authFailures).toBe(0)
  })

  it('does not bring back a session that was signed out during the refresh', async () => {
    authClient.defaults.adapter = (config) => {
      useAuth().logout()
      return answer(config, 200, { data: { access_token: 'new', refresh_token: 'r2' } })
    }
    await expect(client.get('/a')).rejects.toThrow()
    expect(getStoredToken()).toBe('')
    expect(getStoredRefreshToken()).toBe('')
    expect(authFailures).toBe(0)
  })
})
