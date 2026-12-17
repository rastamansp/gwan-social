/**
 * APAGA todo o conteúdo do banco (usuários, posts, comentários, avaliações, amizades, sessões)
 * e recria o conjunto de demonstração.
 *
 * Exige RESET_CONFIRM igual ao nome do banco da DATABASE_URL, para não rodar por engano
 * contra o banco errado:
 *
 *   RESET_CONFIRM=gwan_social_dev npm run prisma:reset-demo --workspace=api
 *
 * Faça backup antes em ambiente compartilhado (pg_dump): não há como desfazer.
 */
import { PrismaClient } from '@prisma/client'
import { runAllSeeds } from './seeds/runAllSeeds'

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL ?? ''
  const dbName = new URL(url).pathname.replace(/^\//, '')
  if (!dbName || process.env.RESET_CONFIRM !== dbName) {
    throw new Error(
      `Recusado: defina RESET_CONFIRM=${dbName || '<nome do banco>'} para apagar e recriar o conteúdo.`,
    )
  }

  const prisma = new PrismaClient()
  try {
    const deleted = await prisma.$transaction([
      prisma.postMention.deleteMany(),
      prisma.rating.deleteMany(),
      prisma.comment.deleteMany(),
      prisma.postMedia.deleteMany(),
      prisma.post.deleteMany(),
      prisma.friendship.deleteMany(),
      prisma.refreshToken.deleteMany(),
      prisma.user.deleteMany(),
    ])
    console.log(`Apagado em ${dbName}: ${deleted.map((d) => d.count).join(' / ')} (menções / avaliações / comentários / mídias / posts / amizades / sessões / usuários)`)
    await runAllSeeds(prisma)
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e)
  process.exit(1)
})
