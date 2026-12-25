import { ref, computed } from 'vue'
import type { AuthUser } from '@/types/auth'

const isClient = typeof window !== 'undefined'

const TOKEN_KEY = 'portfolio_access_token'
const REFRESH_TOKEN_KEY = 'portfolio_refresh_token'
const USER_KEY = 'portfolio_user'

export function getStoredToken(): string {
  return isClient ? localStorage.getItem(TOKEN_KEY) || '' : ''
}

/** Lives 7 days. client.ts exchanges it for a new pair on a 401. */
export function getStoredRefreshToken(): string {
  return isClient ? localStorage.getItem(REFRESH_TOKEN_KEY) || '' : ''
}

/** An empty `refresh` keeps the stored one: not every refresh response has a new one. */
export function setTokens(access: string, refresh: string) {
  token.value = access
  if (isClient) {
    localStorage.setItem(TOKEN_KEY, access)
    if (refresh) localStorage.setItem(REFRESH_TOKEN_KEY, refresh)
  }
}

/** client.ts emits when the session cannot be refreshed; App.vue then asks for a new login. */
type AuthFailedListener = () => void
const authFailedListeners = new Set<AuthFailedListener>()
export function onAuthFailed(listener: AuthFailedListener): () => void {
  authFailedListeners.add(listener)
  return () => authFailedListeners.delete(listener)
}
export function emitAuthFailed(): void {
  authFailedListeners.forEach((fn) => fn())
}

function getStoredUser(): AuthUser | null {
  if (!isClient) return null
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null')
  } catch {
    return null
  }
}

const user = ref(getStoredUser())
const token = ref(getStoredToken())
const isAuthenticated = computed(() => !!token.value && !!user.value)

/** State of the one <AuthModal>, which App.vue mounts. */
const showAuth = ref(false)

/** What the user was trying to do when asked to sign in; runs once they have. */
let pendingIntent: (() => void) | null = null

export function runAuthIntent(): void {
  const intent = pendingIntent
  pendingIntent = null
  intent?.()
}

export function useAuth() {
  function openAuth(intent?: () => void) {
    pendingIntent = intent ?? null
    showAuth.value = true
  }

  function closeAuth() {
    // A dismissed dialog must not leave a stale action queued.
    pendingIntent = null
    showAuth.value = false
  }

  function logout() {
    token.value = ''
    user.value = null
    if (isClient) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(REFRESH_TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    }
  }

  function storeUser(u: AuthUser) {
    user.value = u
    if (isClient) localStorage.setItem(USER_KEY, JSON.stringify(u))
  }

  return { user, isAuthenticated, showAuth, openAuth, closeAuth, storeUser, logout }
}
