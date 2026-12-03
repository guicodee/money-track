import { ApiError, requestTokens, type Tokens } from '#/lib/api/server'
import { redirect } from '@tanstack/react-router'
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'

const ACCESS = 'mt_access'
const REFRESH = 'mt_refresh'
const SEVEN_DAYS = 60 * 60 * 24 * 7
const SKEW_MS = 10_000
const REUSE_MS = 30_000

const cookieBase = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
})

function expiresAt(jwt: string): number | null {
  try {
    const { tokenExpires } = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString())
    return typeof tokenExpires === 'number' ? tokenExpires * 1000 : null
  } catch {
    return null
  }
}

export function saveSession(tokens: Tokens) {
  const tokenExpires = expiresAt(tokens.accessToken)
  const accessMaxAge = tokenExpires ? Math.max(Math.floor((tokenExpires - Date.now()) / 1000), 1) : undefined

  setCookie(ACCESS, tokens.accessToken, { ...cookieBase(), maxAge: accessMaxAge })
  setCookie(REFRESH, tokens.refreshToken, { ...cookieBase(), maxAge: SEVEN_DAYS })
}

export function clearSession() {
  for (const name of [ACCESS, REFRESH]) deleteCookie(name, { path: '/' })
}

export const hasSession = () => Boolean(getCookie(REFRESH))

const pendingRefreshRequests  = new Map<string, Promise<Tokens>>()

function refreshTokens(oldRefreshToken: string) {
  let refreshRequest = pendingRefreshRequests .get(oldRefreshToken)

  if (!refreshRequest) {
    refreshRequest = requestTokens('/auth/refresh', { refreshToken: oldRefreshToken })
    pendingRefreshRequests .set(oldRefreshToken, refreshRequest)
    refreshRequest.then(
      () => setTimeout(() => pendingRefreshRequests .delete(oldRefreshToken), REUSE_MS),
      () => pendingRefreshRequests .delete(oldRefreshToken),
    )
  }

  return refreshRequest
}

export async function requireAccessToken(): Promise<string> {
  const tokenAccess = getCookie(ACCESS)
  const tokenExpires = tokenAccess ? expiresAt(tokenAccess) : null
  if (tokenAccess && tokenExpires && tokenExpires - Date.now() > SKEW_MS) return tokenAccess

  const refresh = getCookie(REFRESH)
  if (!refresh) throw redirect({ to: '/login' })

  try {
    const tokens = await refreshTokens(refresh)
    saveSession(tokens)

    return tokens.accessToken
  } catch (e) {
    if (e instanceof ApiError && (e.status === 400 || e.status === 401)) {
      clearSession()
      throw redirect({ to: '/login' })
    }
    throw e
  }
}