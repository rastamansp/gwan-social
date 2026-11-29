import type { InteractionContextType, InteractionStatus, PrismaClient } from '@prisma/client'
import { DEMO_AUTHOR_USER_ID } from './seedDemoAuthorWithPosts'
import type { DomainInteraction, DomainRating } from './fixtures.types'

const CONTEXTS: readonly InteractionContextType[] = ['social', 'transaction', 'collaboration', 'community']

function asContext(v: string | undefined): InteractionContextType {
  return (CONTEXTS as readonly string[]).includes(v ?? '') ? (v as InteractionContextType) : 'social'
}

type InteractionSeedRow = {
  id: string
  fromUserId: string
  toUserId: string
  contextType: InteractionContextType
  source: string | null
  status: InteractionStatus
  createdAt: Date
  confirmedAt: Date | null
}

async function upsertInteraction(prisma: PrismaClient, row: InteractionSeedRow): Promise<void> {
  const data = {
    fromUserId: row.fromUserId,
    toUserId: row.toUserId,
    contextType: row.contextType,
    source: row.source,
    status: row.status,
    createdAt: row.createdAt,
    confirmedAt: row.confirmedAt,
    declinedAt: null,
  }
  await prisma.interaction.upsert({
    where: { id: row.id },
    create: { id: row.id, ...data },
    update: data,
  })
}

/**
 * Interações do fixture (`domain.interactions`). No JSON elas já estão `completed` e servem de
 * `interactionId` às avaliações, então entram como `confirmed`, com o contexto da avaliação que
 * as referencia (omissão `social`). Os ids são mantidos, para `ratings.interaction_id` apontar
 * para uma linha real.
 */
export async function seedInteractions(
  prisma: PrismaClient,
  interactions: DomainInteraction[],
  ratings: DomainRating[],
): Promise<void> {
  const contextByInteraction = new Map<string, string>()
  for (const r of ratings) {
    if (r.interactionId) contextByInteraction.set(r.interactionId, r.contextType)
  }

  for (const i of interactions) {
    if (i.actorUserId === i.targetUserId) continue
    const at = new Date(i.occurredAt)
    await upsertInteraction(prisma, {
      id: i.id,
      fromUserId: i.actorUserId,
      toUserId: i.targetUserId,
      contextType: asContext(contextByInteraction.get(i.id)),
      source: i.referenceType === 'post' ? i.referenceId : null,
      status: 'confirmed',
      createdAt: at,
      confirmedAt: at,
    })
  }
}

/**
 * Interações da conta demo (`gwanseed_posts`) com utilizadores do fixture: confirmadas em
 * vários contextos e um pedido recebido ainda `pending`, para a web ter o que confirmar.
 * Devolve quantas linhas gravou.
 */
export async function seedDemoInteractions(prisma: PrismaClient): Promise<number> {
  const day = 86_400_000
  const now = Date.now()
  const rows: InteractionSeedRow[] = [
    {
      id: 'cafebabe-4444-4444-8444-444444444441',
      fromUserId: DEMO_AUTHOR_USER_ID,
      toUserId: 'user_001',
      contextType: 'social',
      source: null,
      status: 'confirmed',
      createdAt: new Date(now - 10 * day),
      confirmedAt: new Date(now - 9 * day),
    },
    {
      id: 'cafebabe-4444-4444-8444-444444444442',
      fromUserId: DEMO_AUTHOR_USER_ID,
      toUserId: 'user_002',
      contextType: 'collaboration',
      source: null,
      status: 'confirmed',
      createdAt: new Date(now - 8 * day),
      confirmedAt: new Date(now - 8 * day + 3_600_000),
    },
    {
      id: 'cafebabe-4444-4444-8444-444444444443',
      fromUserId: 'user_003',
      toUserId: DEMO_AUTHOR_USER_ID,
      contextType: 'community',
      source: null,
      status: 'confirmed',
      createdAt: new Date(now - 6 * day),
      confirmedAt: new Date(now - 5 * day),
    },
    {
      id: 'cafebabe-4444-4444-8444-444444444444',
      fromUserId: 'user_004',
      toUserId: DEMO_AUTHOR_USER_ID,
      contextType: 'transaction',
      source: null,
      status: 'pending',
      createdAt: new Date(now - 2 * day),
      confirmedAt: null,
    },
  ]
  for (const row of rows) {
    await upsertInteraction(prisma, row)
  }
  return rows.length
}
