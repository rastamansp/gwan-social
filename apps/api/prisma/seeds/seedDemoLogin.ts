import * as argon2 from 'argon2'
import type { PrismaClient } from '@prisma/client'

/**
 * Conta que a tela de login mostra pré-preenchida (`DEMO_TEST_USER` / `DEMO_TEST_PASSWORD`
 * em `apps/web/src/contexts/AuthContext.tsx`). Sem ela, com a API ativa, o primeiro
 * "Entrar" responde 401. A senha tem 7 caracteres, abaixo do mínimo do registo (8),
 * por isso só pode nascer aqui.
 */
export const DEMO_LOGIN_USER_ID = 'cafebabe-0000-4000-8000-000000000001'
export const DEMO_LOGIN_USERNAME = 'demo'
export const DEMO_LOGIN_PASSWORD_PLAIN = 'demo123'

export async function seedDemoLogin(prisma: PrismaClient): Promise<void> {
  const passwordHash = await argon2.hash(DEMO_LOGIN_PASSWORD_PLAIN, { type: argon2.argon2id })
  const profile = {
    displayName: 'Conta demo',
    headline: 'Conta de demonstração',
    bio: 'Conta de teste exibida na tela de login (demo / demo123).',
  }

  await prisma.user.upsert({
    where: { username: DEMO_LOGIN_USERNAME },
    create: { id: DEMO_LOGIN_USER_ID, username: DEMO_LOGIN_USERNAME, passwordHash, ...profile },
    update: { passwordHash },
  })
}
