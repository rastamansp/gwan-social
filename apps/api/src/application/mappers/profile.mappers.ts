import type { User } from '@prisma/client'
import type { RatingStats } from '../../infrastructure/prisma/social-score.service'
import type { SocialPost } from '../../types/socialPost.types'
import { orderPostsForFeed } from '../shared/feed-order'

export type PublicProfileDto = {
  id: string
  username: string
  displayName: string
  avatarUrl: string
  headline: string
  bio: string | null
  socialScore: number
  /** Avaliações recebidas; `0` quer dizer que `socialScore` ainda é o valor por omissão. */
  ratingCount: number
  reputationByContext: Record<string, number>
}

export function publicUserFromPrisma(user: User, stats: RatingStats): PublicProfileDto {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl ?? '',
    headline: user.headline ?? '',
    bio: user.bio ?? null,
    socialScore: stats.score,
    ratingCount: stats.count,
    reputationByContext: { social: stats.score },
  }
}

export function postsByAuthorOrdered(all: SocialPost[], authorId: string): SocialPost[] {
  const filtered = all.filter((p) => p.author.id === authorId)
  return orderPostsForFeed(filtered)
}
