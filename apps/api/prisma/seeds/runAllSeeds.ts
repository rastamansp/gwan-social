import type { PrismaClient } from '@prisma/client'
import { buildDemoPetsDomain } from './demoPets'
import { seedComments } from './seedComments'
import { seedDemoLogin, DEMO_LOGIN_PASSWORD_PLAIN, DEMO_LOGIN_USERNAME } from './seedDemoLogin'
import { seedFriendships } from './seedFriendships'
import { seedPostMedia } from './seedPostMedia'
import { seedPostMentions } from './seedPostMentions'
import { seedPosts } from './seedPosts'
import { seedRatings } from './seedRatings'
import { seedUsers } from './seedUsers'

/**
 * Seed de demonstração (perfis de gatos e cachorros — ver `demoPets.ts`) + a conta de login
 * `demo` / `demo123` que a tela de login mostra pré-preenchida.
 * Ordem respeitando FKs: users → posts → media → comments → ratings → friendships → mentions.
 * Idempotente (upsert); para trocar o conteúdo inteiro use `npm run prisma:reset-demo`.
 */
export async function runAllSeeds(prisma: PrismaClient): Promise<void> {
  const d = buildDemoPetsDomain()

  await seedUsers(prisma, d.users)
  await seedPosts(prisma, d.posts)
  await seedPostMedia(prisma, d.postMedia)
  await seedComments(prisma, d.comments)
  await seedRatings(prisma, d.ratings)
  await seedFriendships(prisma, d.friendships)
  await seedPostMentions(prisma, d.postMentions)

  await seedDemoLogin(prisma)

  console.log(
    `Seed OK: ${d.users.length} perfis, ${d.posts.length} posts, ${d.comments.length} comentários, ${d.ratings.length} avaliações, ${d.friendships.length} amizades. Login demo: ${DEMO_LOGIN_USERNAME} / ${DEMO_LOGIN_PASSWORD_PLAIN}`,
  )
}
