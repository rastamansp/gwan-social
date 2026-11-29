import type { Interaction, User } from '@prisma/client'
import type {
  InteractionContextTypeValue,
  InteractionDirectionValue,
  InteractionStatusValue,
} from '../shared/interaction-catalog'

export type InteractionCounterpartJson = {
  id: string
  username: string
  displayName: string
  avatarUrl: string
}

export type InteractionJson = {
  id: string
  fromUserId: string
  toUserId: string
  contextType: InteractionContextTypeValue
  source: string | null
  status: InteractionStatusValue
  createdAt: string
  confirmedAt: string | null
  declinedAt: string | null
  /** Do ponto de vista de quem pede: `sent` se iniciou, `received` se é o destinatário. */
  direction: InteractionDirectionValue
  /** A outra pessoa da interação (resumo público). */
  counterpart: InteractionCounterpartJson
}

type CounterpartUser = Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>

export type InteractionWithUsers = Interaction & { from: CounterpartUser; to: CounterpartUser }

/** Campos de utilizador a carregar em `include` para montar o `counterpart`. */
export const INTERACTION_USER_SELECT = {
  id: true,
  username: true,
  displayName: true,
  avatarUrl: true,
} as const

export const INTERACTION_INCLUDE = {
  from: { select: INTERACTION_USER_SELECT },
  to: { select: INTERACTION_USER_SELECT },
} as const

export function interactionToJson(row: InteractionWithUsers, viewerUserId: string): InteractionJson {
  const direction: InteractionDirectionValue = row.fromUserId === viewerUserId ? 'sent' : 'received'
  const other = direction === 'sent' ? row.to : row.from
  return {
    id: row.id,
    fromUserId: row.fromUserId,
    toUserId: row.toUserId,
    contextType: row.contextType,
    source: row.source,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    confirmedAt: row.confirmedAt?.toISOString() ?? null,
    declinedAt: row.declinedAt?.toISOString() ?? null,
    direction,
    counterpart: {
      id: other.id,
      username: other.username,
      displayName: other.displayName,
      avatarUrl: other.avatarUrl ?? '',
    },
  }
}
