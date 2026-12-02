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
    const { exp } = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString())
    return typeof exp === 'number' ? exp * 1000 : null
  } catch {
    return null
  }
}

export function saveSession(tokens: Tokens) {
  const exp = expiresAt(tokens.accessToken)
  const accessMaxAge = exp ? Math.max(Math.floor((exp - Date.now()) / 1000), 1) : undefined

  setCookie(ACCESS, tokens.accessToken, { ...cookieBase(), maxAge: accessMaxAge })
  setCookie(REFRESH, tokens.refreshToken, { ...cookieBase(), maxAge: SEVEN_DAYS })
}

export function clearSession() {
  for (const name of [ACCESS, REFRESH]) deleteCookie(name, { path: '/' })
}

export const hasSession = () => Boolean(getCookie(REFRESH))

const inflight = new Map<string, Promise<Tokens>>()

function refreshTokens(oldRefreshToken: string) {
  let promise = inflight.get(oldRefreshToken)
  if (!promise) {
    promise = requestTokens('/auth/refresh', { refreshToken: oldRefreshToken })
    inflight.set(oldRefreshToken, promise)
    promise.then(
      () => setTimeout(() => inflight.delete(oldRefreshToken), REUSE_MS),
      () => inflight.delete(oldRefreshToken),
    )
  }
  return promise
}

export async function requireAccessToken(): Promise<string> {
  const access = getCookie(ACCESS)
  const exp = access ? expiresAt(access) : null
  if (access && exp && exp - Date.now() > SKEW_MS) return access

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