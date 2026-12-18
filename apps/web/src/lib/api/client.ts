import { getAccessToken, getRefreshToken, setAuthTokens } from '@/lib/api/authStorage'
import { parseAuthTokensResponse } from '@/lib/api/authTokens'
import { getApiBaseUrl } from '@/lib/api/config'

export class ApiHttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiHttpError'
  }
}

const DEFAULT_TIMEOUT_MS = 25_000

function joinBaseAndPath(base: string, path: string): string {
  const p = path.startsWith('/') ? path.slice(1) : path
  return `${base}/${p}`
}

function parseErrorMessage(status: number, text: string): string {
  try {
    const j = JSON.parse(text) as { message?: unknown; error?: unknown }
    if (Array.isArray(j.message)) {
      return j.message.map(String).join('; ')
    }
    if (typeof j.message === 'string') return j.message
    if (typeof j.error === 'string') return j.error
  } catch {
    // ignore
  }
  return text || statusTextFallback(status)
}

function statusTextFallback(status: number): string {
  if (status === 401) return 'Não autorizado'
  if (status === 422) return 'Dados inválidos'
  if (status === 503) return 'Serviço indisponível'
  return `Erro HTTP ${status}`
}

function wrapFetchError(err: unknown): never {
  if (err instanceof ApiHttpError) throw err
  if (err instanceof Error && err.name === 'AbortError') {
    throw new ApiHttpError(0, 'Pedido expirou ou foi cancelado.')
  }
  if (err instanceof TypeError && typeof err.message === 'string') {
    throw new ApiHttpError(0, 'Sem ligação ao servidor. Confirma que a API está a correr e a URL em VITE_API_URL.')
  }
  throw err
}

function authHeaders(skipAuth?: boolean): Record<string, string> {
  if (skipAuth) return {}
  const t = getAccessToken()
  return t ? { Authorization: `Bearer ${t}` } : {}
}

/**
 * Uma renovação de cada vez. A API rotaciona o refresh token (cada uso revoga o anterior),
 * então dois 401 simultâneos que renovassem cada um por si fariam o segundo falhar com
 * "Sessão inválida" e deslogar quem estava com a sessão boa.
 */
let refreshInFlight: Promise<boolean> | null = null
/** Refresh token que a API já recusou: um 401 que chega depois não tenta de novo com ele. */
let rejectedRefreshToken: string | null = null

async function renewAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken()
  const base = getApiBaseUrl()
  if (!refreshToken || !base || refreshToken === rejectedRefreshToken) return false
  try {
    const res = await fetch(joinBaseAndPath(base, '/auth/refresh'), {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
    if (!res.ok) {
      // 401/400 = sessão revogada ou expirada. Erro de servidor não condena o token.
      if (res.status < 500) rejectedRefreshToken = refreshToken
      return false
    }
    setAuthTokens(parseAuthTokensResponse(await res.json()))
    return true
  } catch {
    return false
  }
}

function refreshAccessTokenOnce(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = renewAccessToken().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

/**
 * `fetch` com Bearer. O access token dura 15 min (`JWT_ACCESS_EXPIRES_SEC`); ao receber 401,
 * renova pelo refresh token e repete o pedido UMA vez. Se a renovação falhar, devolve o 401
 * original, e quem chamou trata como sessão inválida (como antes).
 */
async function authFetch(url: string, init: RequestInit, skipAuth?: boolean): Promise<Response> {
  const send = () =>
    fetch(url, {
      ...init,
      headers: { ...(init.headers as Record<string, string> | undefined), ...authHeaders(skipAuth) },
    })

  const tokenSent = skipAuth ? null : getAccessToken()
  const res = await send()
  if (res.status !== 401 || skipAuth || !tokenSent) return res

  // Outro pedido já renovou enquanto este estava em voo: basta repetir com o token novo.
  const current = getAccessToken()
  const renewed = current && current !== tokenSent ? true : await refreshAccessTokenOnce()
  return renewed ? send() : res
}

export async function apiGet<T>(
  path: string,
  options?: {
    query?: Record<string, string | number | undefined | null>
    timeoutMs?: number
    skipAuth?: boolean
  },
): Promise<T> {
  const base = getApiBaseUrl()
  if (!base) {
    throw new Error('VITE_API_URL não definida')
  }

  const url = new URL(joinBaseAndPath(base, path))
  if (options?.query) {
    for (const [k, v] of Object.entries(options.query)) {
      if (v === undefined || v === null || v === '') continue
      url.searchParams.set(k, String(v))
    }
  }

  const ctrl = new AbortController()
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const timeout =
    timeoutMs > 0
      ? window.setTimeout(() => ctrl.abort(), timeoutMs)
      : 0

  try {
    const res = await authFetch(
      url.toString(),
      {
        method: 'GET',
        credentials: 'include',
        signal: ctrl.signal,
        headers: {
        },
      },
      options?.skipAuth,
    )
    if (!res.ok) {
      const text = await res.text()
      throw new ApiHttpError(res.status, parseErrorMessage(res.status, text))
    }
    return (await res.json()) as T
  } catch (err) {
    return wrapFetchError(err)
  } finally {
    if (timeout) window.clearTimeout(timeout)
  }
}

export async function apiDelete(
  path: string,
  options?: {
    timeoutMs?: number
    skipAuth?: boolean
  },
): Promise<void> {
  const base = getApiBaseUrl()
  if (!base) {
    throw new Error('VITE_API_URL não definida')
  }

  const url = joinBaseAndPath(base, path)
  const ctrl = new AbortController()
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const timeout =
    timeoutMs > 0
      ? window.setTimeout(() => ctrl.abort(), timeoutMs)
      : 0

  try {
    const res = await authFetch(
      url,
      {
        method: 'DELETE',
        credentials: 'include',
        signal: ctrl.signal,
        headers: {
        },
      },
      options?.skipAuth,
    )
    if (res.status === 204) {
      return
    }
    const text = await res.text()
    if (!res.ok) {
      throw new ApiHttpError(res.status, parseErrorMessage(res.status, text))
    }
  } catch (err) {
    return wrapFetchError(err)
  } finally {
    if (timeout) window.clearTimeout(timeout)
  }
}

/** DELETE com resposta JSON (ex.: post atualizado após apagar comentário). */
export async function apiDeleteJson<T>(
  path: string,
  options?: {
    timeoutMs?: number
    skipAuth?: boolean
  },
): Promise<T> {
  const base = getApiBaseUrl()
  if (!base) {
    throw new Error('VITE_API_URL não definida')
  }

  const url = joinBaseAndPath(base, path)
  const ctrl = new AbortController()
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const timeout =
    timeoutMs > 0
      ? window.setTimeout(() => ctrl.abort(), timeoutMs)
      : 0

  try {
    const res = await authFetch(
      url,
      {
        method: 'DELETE',
        credentials: 'include',
        signal: ctrl.signal,
        headers: {
        },
      },
      options?.skipAuth,
    )
    const text = await res.text()
    if (!res.ok) {
      throw new ApiHttpError(res.status, parseErrorMessage(res.status, text))
    }
    return text ? (JSON.parse(text) as T) : ({} as T)
  } catch (err) {
    return wrapFetchError(err)
  } finally {
    if (timeout) window.clearTimeout(timeout)
  }
}

export async function apiPatch<T>(
  path: string,
  body: unknown,
  options?: {
    timeoutMs?: number
    skipAuth?: boolean
  },
): Promise<T> {
  const base = getApiBaseUrl()
  if (!base) {
    throw new Error('VITE_API_URL não definida')
  }

  const url = joinBaseAndPath(base, path)
  const ctrl = new AbortController()
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const timeout =
    timeoutMs > 0
      ? window.setTimeout(() => ctrl.abort(), timeoutMs)
      : 0

  try {
    const res = await authFetch(
      url,
      {
        method: 'PATCH',
        credentials: 'include',
        signal: ctrl.signal,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      },
      options?.skipAuth,
    )
    if (res.status === 204) {
      return undefined as T
    }
    const text = await res.text()
    if (!res.ok) {
      throw new ApiHttpError(res.status, parseErrorMessage(res.status, text))
    }
    if (!text) {
      return undefined as T
    }
    return JSON.parse(text) as T
  } catch (err) {
    return wrapFetchError(err)
  } finally {
    if (timeout) window.clearTimeout(timeout)
  }
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  options?: {
    timeoutMs?: number
    skipAuth?: boolean
  },
): Promise<T> {
  const base = getApiBaseUrl()
  if (!base) {
    throw new Error('VITE_API_URL não definida')
  }

  const url = joinBaseAndPath(base, path)
  const ctrl = new AbortController()
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const timeout =
    timeoutMs > 0
      ? window.setTimeout(() => ctrl.abort(), timeoutMs)
      : 0

  try {
    const res = await authFetch(
      url,
      {
        method: 'POST',
        credentials: 'include',
        signal: ctrl.signal,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      },
      options?.skipAuth,
    )
    if (res.status === 204) {
      return undefined as T
    }
    const text = await res.text()
    if (!res.ok) {
      throw new ApiHttpError(res.status, parseErrorMessage(res.status, text))
    }
    if (!text) {
      return undefined as T
    }
    return JSON.parse(text) as T
  } catch (err) {
    return wrapFetchError(err)
  } finally {
    if (timeout) window.clearTimeout(timeout)
  }
}

/** POST multipart (ex.: upload de avatar). Não definir Content-Type — o browser define o boundary. */
export async function apiPostMultipart<T>(
  path: string,
  formData: FormData,
  options?: {
    timeoutMs?: number
    skipAuth?: boolean
  },
): Promise<T> {
  const base = getApiBaseUrl()
  if (!base) {
    throw new Error('VITE_API_URL não definida')
  }

  const url = joinBaseAndPath(base, path)
  const ctrl = new AbortController()
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const timeout =
    timeoutMs > 0
      ? window.setTimeout(() => ctrl.abort(), timeoutMs)
      : 0

  try {
    const res = await authFetch(
      url,
      {
        method: 'POST',
        credentials: 'include',
        signal: ctrl.signal,
        headers: {
        },
        body: formData,
      },
      options?.skipAuth,
    )
    if (res.status === 204) {
      return undefined as T
    }
    const text = await res.text()
    if (!res.ok) {
      throw new ApiHttpError(res.status, parseErrorMessage(res.status, text))
    }
    if (!text) {
      return undefined as T
    }
    return JSON.parse(text) as T
  } catch (err) {
    return wrapFetchError(err)
  } finally {
    if (timeout) window.clearTimeout(timeout)
  }
}
