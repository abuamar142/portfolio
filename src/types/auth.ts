/** The signed-in user, as returned by the auth service's /auth/me. */
export interface AuthUser {
  id: string
  email: string
  username: string
  display_name: string
}
