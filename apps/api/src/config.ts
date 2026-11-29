/** Porta padrão do slot 10 do ecossistema GWAN (dev). Os composes de produção definem `PORT`. */
export const DEFAULT_PORT = 3010

/** Origem do Vite do slot 10 (dev). */
export const DEFAULT_CORS_ORIGINS = ['http://localhost:5183', 'http://127.0.0.1:5183']

export function parsePort(portEnv?: string): number {
  const p = Number.parseInt(portEnv ?? String(DEFAULT_PORT), 10)
  return Number.isFinite(p) && p > 0 ? p : DEFAULT_PORT
}

/** Origens CORS (vírgula). */
export function parseCorsOrigins(raw?: string): string[] {
  const t = raw?.trim()
  if (t) {
    return t
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return [...DEFAULT_CORS_ORIGINS]
}

export function publicApiBase(port: number, publicUrl?: string): string {
  const u = publicUrl?.trim().replace(/\/$/, '')
  return u || `http://localhost:${port}`
}

/** Segundos para expiração JWT (env opcional); evita NaN no jsonwebtoken. */
export function parseJwtExpiresSec(raw: string | undefined, fallback: number): number {
  const n = Number.parseInt(raw ?? String(fallback), 10)
  return Number.isFinite(n) && n >= 1 ? n : fallback
}
