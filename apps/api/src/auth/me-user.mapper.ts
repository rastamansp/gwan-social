import type { User } from '@prisma/client'
import { publicUserFromPrisma } from '../application/mappers/profile.mappers'
import type { RatingStats } from '../infrastructure/prisma/social-score.service'

/** Formato alinhado a `GET /me` / `ApiMeUserDto` na web. */
export type MeUserJson = {
  id: string
  username: string
  displayName: string
  avatarUrl: string
  headline: string
  bio: string | null
  socialScore: number
  ratingCount: number
  reputationByContext: Record<string, number>
  handle: string
  email: string | null
}

export function buildMeUserDtoFromPrisma(user: User, stats: RatingStats): MeUserJson {
  const pu = publicUserFromPrisma(user, stats)
  return {
    ...pu,
    handle: `@${user.username}`,
    email: user.email ?? null,
  }
}
