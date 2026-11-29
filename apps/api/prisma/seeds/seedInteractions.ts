import * as argon2 from 'argon2'
import type { InteractionContextType, InteractionStatus, PrismaClient } from '@prisma/client'
import { DEMO_AUTHOR_USER_ID } from './seedDemoAuthorWithPosts'
import type { DomainRating, FixtureDomain } from './fixtures.types'

/** Interação legada do fixture (schemaVersion 2): sem contexto nem confirmação explícita. */
type DomainInteraction = {
  id: string
  actorUserId: string
  targetUserId: string
  type: string
  referenceType: string
  referenceId: string
  occurredAt: string
  status: string
}

/**
 * Conta de login `demo` / `demo123` da tela `/login`. Mesmo id e username usados pelo seed da
 * conta demo (`seedDemoLoginUser`, change add-dev-bootstrap); aqui o upsert é por username e
 * **não** sobrescreve o perfil se a conta já existir — só garante que existe para receber
 * interações. Senha pública de propósito, então nada é criado com `NODE_ENV=production`.
 */
const DEMO_LOGIN_USERNAME = 'demo'
const DEMO_LOGIN_USER_ID = 'cafebabe-0000-4000-8000-000000000001'
const DEMO_LOGIN_PASSWORD_PLAIN = 'demo123'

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
async function seedFixtureInteractions(
  prisma: PrismaClient,
  interactions: DomainInteraction[],
  ratings: DomainRating[],
): Promise<number> {
  const contextByInteraction = new Map<string, string>()
  for (const r of ratings) {
    if (r.interactionId) contextByInteraction.set(r.interactionId, r.contextType)
  }

  let n = 0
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
    n++
  }
  return n
}

/** Garante a conta `demo` (upsert por username, sem tocar no perfil existente). */
async function ensureDemoLoginUser(prisma: PrismaClient): Promise<string> {
  const passwordHash = await argon2.hash(DEMO_LOGIN_PASSWORD_PLAIN, { type: argon2.argon2id })
  const user = await prisma.user.upsert({
    where: { username: DEMO_LOGIN_USERNAME },
    create: {
      id: DEMO_LOGIN_USER_ID,
      username: DEMO_LOGIN_USERNAME,
      displayName: 'Conta demo',
      email: 'demo@seed.local',
      passwordHash,
      headline: 'Conta de desenvolvimento local',
      bio: null,
      avatarUrl: null,
    },
    update: {},
    select: { id: true },
  })
  return user.id
}

/**
 * Interações de uma conta de demonstração com utilizadores do fixture: três confirmadas em
 * contextos diferentes e um pedido recebido ainda `pending`, para a web ter o que confirmar.
 * `idPrefix` tem 32 hex sem os 4 últimos dígitos; ids fixos tornam o seed idempotente.
 */
function demoRows(userId: string, idPrefix: string): InteractionSeedRow[] {
  const day = 86_400_000
  const now = Date.now()
  return [
    {
      id: `${idPrefix}1`,
      fromUserId: userId,
      toUserId: 'user_001',
      contextType: 'social',
      source: null,
      status: 'confirmed',
      createdAt: new Date(now - 10 * day),
      confirmedAt: new Date(now - 9 * day),
    },
    {
      id: `${idPrefix}2`,
      fromUserId: userId,
      toUserId: 'user_002',
      contextType: 'collaboration',
      source: null,
      status: 'confirmed',
      createdAt: new Date(now - 8 * day),
      confirmedAt: new Date(now - 8 * day + 3_600_000),
    },
    {
      id: `${idPrefix}3`,
      fromUserId: 'user_003',
      toUserId: userId,
      contextType: 'community',
      source: null,
      status: 'confirmed',
      createdAt: new Date(now - 6 * day),
      confirmedAt: new Date(now - 5 * day),
    },
    {
      id: `${idPrefix}4`,
      fromUserId: 'user_004',
      toUserId: userId,
      contextType: 'transaction',
      source: null,
      status: 'pending',
      createdAt: new Date(now - 2 * day),
      confirmedAt: null,
    },
  ]
}

/**
 * Entrada única do seed de interações (change add-interactions). Corre depois dos utilizadores
 * do fixture e da conta `gwanseed_posts`.
 */
export async function seedInteractions(
  prisma: PrismaClient,
  domain: FixtureDomain & { interactions?: DomainInteraction[] },
): Promise<void> {
  const fromFixture = await seedFixtureInteractions(prisma, domain.interactions ?? [], domain.ratings)

  const rows = demoRows(DEMO_AUTHOR_USER_ID, 'cafebabe-4444-4444-8444-44444444444')
  if (process.env.NODE_ENV === 'production') {
    console.warn('Seed: interações da conta demo/demo123 NÃO criadas (NODE_ENV=production).')
  } else {
    const demoId = await ensureDemoLoginUser(prisma)
    rows.push(...demoRows(demoId, 'cafebabe-5555-4555-8555-55555555555'))
  }
  for (const row of rows) {
    await upsertInteraction(prisma, row)
  }

  console.info(`[seed] Interações: ${fromFixture} do fixture + ${rows.length} das contas demo.`)
}
