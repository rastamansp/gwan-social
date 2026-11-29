import * as argon2 from 'argon2'
import type { PrismaClient } from '@prisma/client'

/**
 * Conta de login do ambiente de DESENVOLVIMENTO: `demo` / `demo123`.
 *
 * É a conta que a tela `/login` da web já sugere (`DEMO_TEST_USER` / `DEMO_TEST_PASSWORD` em
 * `apps/web/src/contexts/AuthContext.tsx`). A senha é pública de propósito — por isso o seed
 * recusa criá-la com `NODE_ENV=production`.
 */
export const DEMO_LOGIN_USER_ID = 'cafebabe-0000-4000-8000-000000000001'
export const DEMO_LOGIN_USERNAME = 'demo'
export const DEMO_LOGIN_PASSWORD_PLAIN = 'demo123'

export async function seedDemoLoginUser(prisma: PrismaClient): Promise<boolean> {
  if (process.env.NODE_ENV === 'production') {
    console.warn('Seed: conta demo/demo123 NÃO criada (NODE_ENV=production).')
    return false
  }

  const passwordHash = await argon2.hash(DEMO_LOGIN_PASSWORD_PLAIN, { type: argon2.argon2id })
  const profile = {
    username: DEMO_LOGIN_USERNAME,
    displayName: 'Conta demo',
    email: 'demo@seed.local',
    passwordHash,
    headline: 'Conta de desenvolvimento local',
    bio: 'Criada por `seedDemoLoginUser` para o login da tela /login em desenvolvimento.',
  }

  await prisma.user.upsert({
    where: { username: DEMO_LOGIN_USERNAME },
    create: { id: DEMO_LOGIN_USER_ID, avatarUrl: null, ...profile },
    update: profile,
  })
  return true
}
