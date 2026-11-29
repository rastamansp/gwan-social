import { apiGet, apiPost } from '@/lib/api/client'
import type { PaginatedResult } from '@/lib/api/types'

/** Alinhado a `apps/api/src/application/shared/interaction-catalog.ts`. */
export type InteractionContextType = 'social' | 'transaction' | 'collaboration' | 'community'
export type InteractionStatus = 'pending' | 'confirmed' | 'declined'
export type InteractionDirection = 'sent' | 'received'

/** Catálogo fechado do MVP, com o texto mostrado na UI. */
export const INTERACTION_CONTEXT_OPTIONS: { value: InteractionContextType; label: string; hint: string }[] = [
  { value: 'social', label: 'Convivência', hint: 'Amizade, vizinhança, encontro casual' },
  { value: 'transaction', label: 'Negócio ou troca', hint: 'Compra, venda, serviço prestado' },
  { value: 'collaboration', label: 'Trabalho conjunto', hint: 'Projeto, equipa, parceria' },
  { value: 'community', label: 'Evento ou grupo', hint: 'Comunidade, voluntariado, evento' },
]

export function interactionContextLabel(v: string): string {
  return INTERACTION_CONTEXT_OPTIONS.find((o) => o.value === v)?.label ?? v
}

export interface ApiInteractionDto {
  id: string
  fromUserId: string
  toUserId: string
  contextType: InteractionContextType
  source: string | null
  status: InteractionStatus
  createdAt: string
  confirmedAt: string | null
  declinedAt: string | null
  direction: InteractionDirection
  counterpart: {
    id: string
    username: string
    displayName: string
    avatarUrl: string
  }
}

export async function fetchRequestInteraction(body: {
  toUserId: string
  contextType: InteractionContextType
  source?: string | null
}): Promise<ApiInteractionDto> {
  return apiPost<ApiInteractionDto>('/interactions', body)
}

export async function fetchConfirmInteraction(id: string): Promise<ApiInteractionDto> {
  return apiPost<ApiInteractionDto>(`/interactions/${encodeURIComponent(id)}/confirm`, {})
}

export async function fetchDeclineInteraction(id: string): Promise<ApiInteractionDto> {
  return apiPost<ApiInteractionDto>(`/interactions/${encodeURIComponent(id)}/decline`, {})
}

export async function fetchMyInteractions(params?: {
  status?: InteractionStatus
  context?: InteractionContextType
  direction?: InteractionDirection
  limit?: number
  cursor?: string | null
}): Promise<PaginatedResult<ApiInteractionDto>> {
  return apiGet<PaginatedResult<ApiInteractionDto>>('/me/interactions', {
    query: {
      status: params?.status,
      context: params?.context,
      direction: params?.direction,
      limit: params?.limit,
      cursor: params?.cursor ?? undefined,
    },
  })
}
