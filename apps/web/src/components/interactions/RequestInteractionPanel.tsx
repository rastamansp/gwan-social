import { useState } from 'react'
import { ApiHttpError } from '@/lib/api/client'
import {
  INTERACTION_CONTEXT_OPTIONS,
  fetchRequestInteraction,
  interactionContextLabel,
  type InteractionContextType,
} from '@/lib/api/interactions'
import { cn } from '@/lib/utils'

interface RequestInteractionPanelProps {
  /** Pessoa do perfil visitado (destinatário do pedido). */
  toUserId: string
  toName: string
}

type Feedback = { kind: 'ok' | 'err'; text: string } | null

/**
 * "Registar interação" no perfil público (UC-INT-01). A interação nasce pendente: só vale depois de
 * a outra pessoa confirmar, então a UI diz isso em vez de prometer o que ainda não aconteceu.
 */
export function RequestInteractionPanel({ toUserId, toName }: RequestInteractionPanelProps) {
  const [open, setOpen] = useState(false)
  const [context, setContext] = useState<InteractionContextType>('social')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>(null)

  const submit = async () => {
    setSubmitting(true)
    setFeedback(null)
    try {
      await fetchRequestInteraction({ toUserId, contextType: context })
      setFeedback({
        kind: 'ok',
        text: `Pedido enviado (${interactionContextLabel(context)}). Fica pendente até ${toName} confirmar.`,
      })
      setOpen(false)
    } catch (err) {
      setFeedback({
        kind: 'err',
        text: err instanceof ApiHttpError ? err.message : 'Não foi possível registar a interação.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mt-6 w-full min-w-0 rounded-2xl border border-neutral-200 bg-stone-50 p-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-500">Interação</p>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700">
            Interagiste com {toName}? Regista o contexto; a interação só conta depois de {toName}{' '}
            confirmar.
          </p>
        </div>
        {!open ? (
          <button
            type="button"
            onClick={() => {
              setOpen(true)
              setFeedback(null)
            }}
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-[0.98]"
          >
            Registar interação
          </button>
        ) : null}
      </div>

      {open ? (
        <fieldset className="mt-4" disabled={submitting}>
          <legend className="text-xs uppercase tracking-[0.2em] text-neutral-400">Em que contexto?</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {INTERACTION_CONTEXT_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className={cn(
                  'flex cursor-pointer flex-col rounded-xl bg-white px-4 py-3 text-sm ring-1 transition',
                  context === opt.value ? 'ring-2 ring-primary' : 'ring-black/10 hover:ring-neutral-300',
                )}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="interaction-context"
                    value={opt.value}
                    checked={context === opt.value}
                    onChange={() => setContext(opt.value)}
                    className="accent-primary"
                  />
                  <span className="font-medium text-neutral-900">{opt.label}</span>
                </span>
                <span className="mt-1 pl-6 text-xs text-neutral-500">{opt.hint}</span>
              </label>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={submit}
              className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 active:scale-[0.98] disabled:opacity-60"
            >
              {submitting ? 'A enviar…' : 'Enviar pedido'}
            </button>
          </div>
        </fieldset>
      ) : null}

      {feedback ? (
        <p
          role="status"
          className={cn(
            'mt-4 rounded-xl px-4 py-2 text-sm ring-1',
            feedback.kind === 'ok'
              ? 'bg-emerald-50 text-emerald-900 ring-emerald-200/80'
              : 'bg-amber-50 text-amber-900 ring-amber-200/80',
          )}
        >
          {feedback.text}
        </p>
      ) : null}
    </div>
  )
}
