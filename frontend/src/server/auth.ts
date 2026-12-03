import { api, ApiError, requestTokens } from '#/lib/api/server'
import { loginSchema, registerSchema } from '@/lib/schemas/auth'
import { clearSession, hasSession, saveSession } from '@/server/session'
import { createServerFn } from '@tanstack/react-start'

async function startSession(email: string, password: string) {
  const tokens = await requestTokens('/users/autenticate', { body: { email, password } })
  saveSession(tokens)
}

export const loginFn = createServerFn({ method: 'POST' })
  .validator((d: unknown) => loginSchema.parse(d))
  .handler(async ({ data }) => {
    try {
      await startSession(data.email, data.password)
      return { ok: true as const }
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 400 || e.status === 401) {
          return { 
            ok: false as const, 
            message: 'E-mail ou senha incorretos.' 
          }
        }

        if (e.status === 429) {
          return { 
            ok: false as const, 
            message: 'Muitas tentativas. Aguarde um instante e tente de novo.' 
          }
        }
      }

      return { 
        ok: false as const, 
        message: 'Não foi possível entrar agora. Tente novamente.' 
      }
    }
  })

export const registerFn = createServerFn({ method: 'POST' })
  .validator((d: unknown) => registerSchema.parse(d))
  .handler(async ({ data }) => {
    try {
      await api('/users/register', {
        method: 'POST',
        body: { name: data.name, email: data.email, password: data.password },
      })
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 409) 
          return { 
          ok: false as const, 
          message: 'Este e-mail já está cadastrado.' 
        }
        
        if (e.status === 400) 
          return { 
          ok: false as const, 
          message: 'Dados inválidos. Confira os campos e tente novamente.' 
        }
        
        if (e.status === 429) 
          return { 
          ok: false as const, 
          message: 'Muitas tentativas. Aguarde um instante e tente de novo.' 
        }
      }

      return { 
        ok: false as const,
        message: 'Não foi possível criar a conta agora. Tente novamente.' 
      }
    }

    try {
      await startSession(data.email, data.password)
      return { ok: true as const, loggedIn: true }
    } catch {
      return { ok: true as const, loggedIn: false }
    }
  })

export const logoutFn = createServerFn({ method: 'POST' }).handler(async () => {
  clearSession()
})

export const getSessionFn = createServerFn().handler(async () => ({
  authenticated: hasSession(),
}))