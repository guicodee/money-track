import { createServerFn } from '@tanstack/react-start'
import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'
import { loginSchema } from '@/lib/schemas/auth'
import { api, ApiError } from '#/lib/api/server'

const COOKIE = 'mt_session'

export const loginFn = createServerFn({ method: 'POST' })
  .validator((d: unknown) => loginSchema.parse(d))
  .handler(async ({ data }) => {
    try {
      const { accessToken } = await api<{ 
        accessToken: string, 
        refreshToken: string 
      }>('/users/autenticate', { method: 'POST', body: data })
      setCookie(COOKIE, accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 8,
      })
      return { ok: true as const }
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 400 || e.status === 401) {
          return { ok: false as const, message: 'E-mail ou senha incorretos.' }
        }
        if (e.status === 429) {
          return { ok: false as const, message: 'Muitas tentativas. Aguarde um instante e tente de novo.' }
        }
      }
      return { ok: false as const, message: 'Não foi possível entrar agora. Tente novamente.' }
    }
  })

export const logoutFn = createServerFn({ method: 'POST' }).handler(async () => {
  deleteCookie(COOKIE)
})

export const getSessionFn = createServerFn().handler(async () => ({
  authenticated: Boolean(getCookie(COOKIE)),
}))

export function requireToken() {
  const token = getCookie(COOKIE)
  if (!token) throw new Error('UNAUTHENTICATED')
  return token
}