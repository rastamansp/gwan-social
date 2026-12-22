import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { ProfileFeedLayout } from '@/components/profile/ProfileFeedLayout'
import { useAuth } from '@/contexts/AuthContext'
import { useSessionUser } from '@/contexts/SessionUserContext'
import { isApiEnabled } from '@/lib/api/config'
import { fetchUserProfile } from '@/lib/api/endpoints'
import { myProfilePath } from '@/lib/routes'

/** Mesma normalização da API: sem espaços, sem o `@` do handle, minúsculas. */
function normalizeUsernameRef(ref: string): string {
  return ref.trim().replace(/^@/, '').toLowerCase()
}

/**
 * Perfil público (`/user/:userId`). O parâmetro pode ser o id ou o nome de utilizador
 * (`/user/demo`): a API aceita os dois, e aqui o nome vira id antes de montar o perfil,
 * porque o resto da página (diretório de perfis, "é o meu perfil?") trabalha por id.
 * O próprio utilizador é redirecionado para `/user`.
 */
export default function UserProfilePage() {
  const { userId: ref = '' } = useParams()
  const { isAuthenticated, username } = useAuth()
  const { userId: sessionId, resolveUser } = useSessionUser()
  const useApi = isApiEnabled()

  /** Já é um id conhecido (perfil carregado antes): não precisa de resolver. */
  const knownId = ref && resolveUser(ref) ? ref : null
  const isOwnByUsername =
    isAuthenticated && Boolean(username) && normalizeUsernameRef(ref) === username?.toLowerCase()

  const [resolved, setResolved] = useState<{ ref: string; id: string } | null>(null)

  useEffect(() => {
    if (!useApi || !ref || knownId || isOwnByUsername) return
    let cancelled = false
    fetchUserProfile(ref)
      .then((p) => {
        if (!cancelled) setResolved({ ref, id: p.id })
      })
      .catch(() => {
        // Sem resolução, segue com o parâmetro: o layout mostra "Perfil não encontrado".
        if (!cancelled) setResolved({ ref, id: ref })
      })
    return () => {
      cancelled = true
    }
  }, [useApi, ref, knownId, isOwnByUsername])

  const profileId = knownId ?? (resolved?.ref === ref ? resolved.id : null)

  if (
    isAuthenticated &&
    (isOwnByUsername || (sessionId && (ref === sessionId || profileId === sessionId)))
  ) {
    return <Navigate to={myProfilePath()} replace />
  }

  if (!useApi) return <ProfileFeedLayout profileUserId={ref} />

  if (!profileId) {
    return (
      <div className="mx-auto max-w-7xl px-3 py-12 text-center sm:px-4 sm:py-16 md:px-8">
        <p className="font-display text-lg text-neutral-600">A carregar perfil…</p>
      </div>
    )
  }

  return <ProfileFeedLayout profileUserId={profileId} />
}
