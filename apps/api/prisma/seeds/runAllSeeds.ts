import type { PrismaClient } from '@prisma/client'
import { loadFixtures } from './loadFixtures'
import { seedComments } from './seedComments'
import { seedFriendships } from './seedFriendships'
import { seedDemoInteractions, seedInteractions } from './seedInteractions'
import { seedPostMedia } from './seedPostMedia'
import { seedPostMentions } from './seedPostMentions'
import { seedPosts } from './seedPosts'
import { seedRatings } from './seedRatings'
import { seedUsers } from './seedUsers'
import { seedDemoAuthorWithPosts } from './seedDemoAuthorWithPosts'

/**
 * Ordem respeitando FKs: users → posts → media → comments → interactions → ratings → friendships → mentions.
 */
export async function runAllSeeds(prisma: PrismaClient): Promise<void> {
  const fixtures = loadFixtures()
  const d = fixtures.domain

  await seedUsers(prisma, d.users)
  await seedPosts(prisma, d.posts)
  await seedPostMedia(prisma, d.postMedia)
  await seedComments(prisma, d.comments)
  await seedInteractions(prisma, d.interactions ?? [], d.ratings)
  await seedRatings(prisma, d.ratings)
  await seedFriendships(prisma, d.friendships)
  await seedPostMentions(prisma, d.postMentions)

  await seedDemoAuthorWithPosts(prisma)
  const demoInteractions = await seedDemoInteractions(prisma)

  console.log(
    `Seed OK: ${d.users.length} users, ${d.posts.length} posts, ${d.postMedia.length} media, ${d.comments.length} comments, ${d.ratings.length} ratings, ${d.friendships.length} friendships, ${d.postMentions.length} mentions, ${d.interactions?.length ?? 0} interactions (+ demo author com 2 posts e ${demoInteractions} interações).`,
  )
}
