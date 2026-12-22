import { useEffect, useState } from 'react'
import type { UserProfile } from '@/data/legacyFeed.types'
import { ApiHttpError } from '@/lib/api/client'
import { isApiEnabled } from '@/lib/api/config'
import { fetchUsersList } from '@/lib/api/endpoints'
import { mapApiPublicUserToProfile } from '@/lib/api/mapApiUserToProfile'

export type RankingProfilesStatus = 'idle' | 'loading' | 'ok' | 'err'

const PAGE_LIMIT = 100
/** Teto de segurança: 20 páginas × 100 = 2 000 perfis por ranking. */
const MAX_PAGES = 20

/**
 * Todos os utilizadores registados (`GET /users`, todas as páginas), para o ranking.
 * Ordenar exige a lista inteira: uma página só ordenaria os primeiros por nome.
 * `truncated` avisa quando o teto de páginas cortou a lista.
 */
export function useRankingProfiles(): {
  profiles: UserProfile[]
  status: RankingProfilesStatus
  useApi: boolean
  errorMessage: string | null
  truncated: boolean
} {
  const useApi = isApiEnabled()
  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const [status, setStatus] = useState<RankingProfilesStatus>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [truncated, setTruncated] = useState(false)

  useEffect(() => {
    if (!useApi) {
      setProfiles([])
      setStatus('idle')
      setErrorMessage(null)
      setTruncated(false)
      return
    }
    let cancelled = false
    setStatus('loading')
    setErrorMessage(null)
    ;(async () => {
      try {
        const all: UserProfile[] = []
        let cursor: string | null = null
        let pages = 0
        let hasMore = true
        while (hasMore && pages < MAX_PAGES) {
          const page = await fetchUsersList({ limit: PAGE_LIMIT, cursor })
          all.push(...page.items.map(mapApiPublicUserToProfile))
          cursor = page.nextCursor
          hasMore = page.hasMore && cursor != null
          pages += 1
        }
        if (cancelled) return
        setProfiles(all)
        setTruncated(hasMore)
        setStatus('ok')
      } catch (e: unknown) {
        if (cancelled) return
        setProfiles([])
        setStatus('err')
        setErrorMessage(
          e instanceof ApiHttpError
            ? `Erro ${e.status} ao carregar utilizadores.`
            : 'Não foi possível ligar à API.',
        )
      }
    })()
    return () => {
      cancelled = true
    }
  }, [useApi])

  return { profiles, status, useApi, errorMessage, truncated }
}
