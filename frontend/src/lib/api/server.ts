const BASE = process.env.API_URL!

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

type Options = Omit<RequestInit, 'body'> & { token?: string; body?: unknown }

export async function api<T>(path: string, { token, body, headers, ...init }: Options = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!res.ok) throw new ApiError(res.status, await res.text())
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

export type Tokens = { accessToken: string; refreshToken: string }

export async function requestTokens(
  path: string,
  opts: { body?: unknown; refreshToken?: string } = {},
): Promise<Tokens> {
  const headers: Record<string, string> = {}
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'
  if (opts.refreshToken) headers.Cookie = `refreshToken=${opts.refreshToken}`

  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  })
  if (!res.ok) throw new ApiError(res.status, await res.text())

  const { accessToken } = (await res.json()) as { accessToken?: string }
  const cookie = res.headers.getSetCookie().find((c) => c.startsWith('refreshToken='))
  const refreshToken = cookie?.split(';')[0].slice('refreshToken='.length)

  if (!accessToken || !refreshToken) throw new ApiError(502, 'Resposta de autenticação incompleta')
  return { accessToken, refreshToken }
}