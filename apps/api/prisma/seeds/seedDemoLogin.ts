import * as argon2 from 'argon2'
import type { PrismaClient } from '@prisma/client'

/**
 * Conta que a tela de login mostra pré-preenchida (`DEMO_TEST_USER` / `DEMO_TEST_PASSWORD`
 * em `apps/web/src/contexts/AuthContext.tsx`). Sem ela, com a API ativa, o primeiro
 * "Entrar" responde 401. A senha tem 7 caracteres, abaixo do mínimo do registo (8),
 * por isso só pode nascer aqui.
 *
 * No conjunto de demonstração (`demoPets.ts`) ela é um vizinho recém-chegado: já tem amigos,
 * então o perfil não abre vazio, mas ainda não postou nem foi avaliado — é quem avalia.
 * É a ÚNICA conta com senha; os perfis de pets não fazem login.
 */
export const DEMO_LOGIN_USER_ID = 'cafebabe-0000-4000-8000-000000000001'
export const DEMO_LOGIN_USERNAME = 'demo'
export const DEMO_LOGIN_PASSWORD_PLAIN = 'demo123'

const DEMO_LOGIN_FRIENDS = ['pet_caramelo', 'pet_nina', 'svc_passeios'] as const

export async function seedDemoLogin(prisma: PrismaClient): Promise<void> {
  const passwordHash = await argon2.hash(DEMO_LOGIN_PASSWORD_PLAIN, { type: argon2.argon2id })
  const profile = {
    displayName: 'Rex',
    headline: 'Vira-lata recém-chegado à Vila · conta de demonstração',
    bio: 'Entre como Rex (demo / demo123) para avaliar, comentar e postar.',
    avatarUrl: 'https://images.unsplash.com/photo-1561037404-61cd46aa615b?w=200&h=200&fit=crop&crop=faces',
  }

  const user = await prisma.user.upsert({
    where: { username: DEMO_LOGIN_USERNAME },
    create: { id: DEMO_LOGIN_USER_ID, username: DEMO_LOGIN_USERNAME, passwordHash, ...profile },
    update: { passwordHash, ...profile },
  })

  for (const friendUserId of DEMO_LOGIN_FRIENDS) {
    const friend = await prisma.user.findUnique({ where: { id: friendUserId }, select: { id: true } })
    if (!friend) continue
    await prisma.friendship.upsert({
      where: { userId_friendUserId: { userId: user.id, friendUserId } },
      create: { userId: user.id, friendUserId, status: 'accepted' },
      update: { status: 'accepted' },
    })
  }
}
