import { useCallback, useEffect, useState } from 'react'
import { UserProfileHoverLink } from '@/components/social/user-tooltip-card'
import { formatRelativeTime } from '@/data/socialPosts.adapters'
import { AVATAR_FALLBACK } from '@/data/ui-constants'
import { ApiHttpError } from '@/lib/api/client'
import {
  fetchConfirmInteraction,
  fetchDeclineInteraction,
  fetchMyInteractions,
  interactionContextLabel,
  type ApiInteractionDto,
} from '@/lib/api/interactions'
import { userProfilePath } from '@/lib/routes'

/**
 * Pedidos de interação recebidos e ainda pendentes, com confirmar/recusar. Quem decide o que é
 * permitido é a API (só o destinatário responde, só a partir de `pending`); aqui só se mostra.
 */
export function ReceivedInteractionRequests() {
  const [items, setItems] = useState<ApiInteractionDto[]>([])
  const [status, setStatus] = useState<'loading' | 'ok' | 'err'>('loading')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const page = await fetchMyInteractions({ direction: 'received', status: 'pending', limit: 50 })
      setItems(page.items)
      setStatus('ok')
    } catch {
      setStatus('err')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const respond = async (item: ApiInteractionDto, action: 'confirm' | 'decline') => {
    setBusyId(item.id)
    setMessage(null)
    try {
      if (action === 'confirm') await fetchConfirmInteraction(item.id)
      else await fetchDeclineInteraction(item.id)
      setItems((prev) => prev.filter((i) => i.id !== item.id))
      setMessage(
        action === 'confirm'
          ? `Interação com ${item.counterpart.displayName} confirmada.`
          : `Pedido de ${item.counterpart.displayName} recusado.`,
      )
    } catch (err) {
      setMessage(err instanceof ApiHttpError ? err.message : 'Não foi possível responder ao pedido.')
      // O estado pode ter mudado noutro lado (ex.: 409): recarrega a lista.
      void load()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mt-6 w-full min-w-0 rounded-2xl border border-neutral-200 bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-500">
        Pedidos de interação recebidos
      </p>
      <p className="mt-2 text-sm text-neutral-600">
        Confirma só o que aconteceu de verdade: uma interação confirmada é o que permite que vocês se
        avaliem naquele contexto.
      </p>

      {status === 'loading' ? <p className="mt-4 text-sm text-neutral-500">A carregar pedidos…</p> : null}
      {status === 'err' ? (
        <p className="mt-4 text-sm text-amber-800">Não foi possível carregar os pedidos de interação.</p>
      ) : null}
      {status === 'ok' && items.length === 0 ? (
        <p className="mt-4 text-sm text-neutral-500">Nenhum pedido pendente.</p>
      ) : null}

      {items.length > 0 ? (
        <ul className="mt-4 space-y-3">
          {items.map((item) => {
            const other = item.counterpart
            const busy = busyId === item.id
            return (
              <li
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl bg-stone-50 p-4 ring-1 ring-black/5 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <img
                    src={other.avatarUrl || AVATAR_FALLBACK}
                    alt=""
                    className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-white"
                  />
                  <div className="min-w-0">
                    <UserProfileHoverLink
                      userId={other.id}
                      to={userProfilePath(other.id)}
                      profileHint={{ name: other.displayName, avatar: other.avatarUrl || undefined }}
                      className="font-medium text-neutral-900 hover:underline"
                    >
                      {other.displayName}
                    </UserProfileHoverLink>
                    <p className="text-xs text-neutral-500">
                      {interactionContextLabel(item.contextType)} ·{' '}
                      <time dateTime={item.createdAt}>{formatRelativeTime(item.createdAt)}</time>
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => respond(item, 'decline')}
                    className="inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-60"
                  >
                    Recusar
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => respond(item, 'confirm')}
                    className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 disabled:opacity-60"
                  >
                    Confirmar
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      ) : null}

      {message ? (
        <p role="status" className="mt-4 text-sm text-neutral-700">
          {message}
        </p>
      ) : null}
    </div>
  )
}
