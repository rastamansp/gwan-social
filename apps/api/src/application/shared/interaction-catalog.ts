/**
 * Catálogo fechado de interações no MVP (UC-INT-01). Espelha os enums
 * `InteractionContextType` e `InteractionStatus` do schema Prisma.
 */
export const INTERACTION_CONTEXT_TYPES = ['social', 'transaction', 'collaboration', 'community'] as const
export type InteractionContextTypeValue = (typeof INTERACTION_CONTEXT_TYPES)[number]

export const INTERACTION_STATUSES = ['pending', 'confirmed', 'declined'] as const
export type InteractionStatusValue = (typeof INTERACTION_STATUSES)[number]

/** Ponto de vista de quem lista: interações que pediu ou que recebeu. */
export const INTERACTION_DIRECTIONS = ['sent', 'received'] as const
export type InteractionDirectionValue = (typeof INTERACTION_DIRECTIONS)[number]

export function isInteractionContextType(v: unknown): v is InteractionContextTypeValue {
  return typeof v === 'string' && (INTERACTION_CONTEXT_TYPES as readonly string[]).includes(v)
}

export function isInteractionStatus(v: unknown): v is InteractionStatusValue {
  return typeof v === 'string' && (INTERACTION_STATUSES as readonly string[]).includes(v)
}

export function isInteractionDirection(v: unknown): v is InteractionDirectionValue {
  return typeof v === 'string' && (INTERACTION_DIRECTIONS as readonly string[]).includes(v)
}

/** Tamanho máximo da referência de origem (ex.: id de post). */
export const INTERACTION_SOURCE_MAX_LENGTH = 200
