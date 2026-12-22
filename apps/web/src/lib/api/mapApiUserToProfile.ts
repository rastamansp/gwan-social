import type { UserProfile } from '@/data/legacyFeed.types'
import { scoreToTier } from '@/data/socialPosts.adapters'

/** DTO público devolvido por `GET /users/:id`. */
export interface ApiPublicUserDto {
  id: string
  username: string
  displayName: string
  avatarUrl: string
  headline?: string | null
  bio: string | null
  socialScore: number
  /** Avaliações recebidas; `0` = `socialScore` ainda é o valor por omissão. Ausente em APIs antigas. */
  ratingCount?: number
  reputationByContext: Record<string, number>
}

/** DTO de `GET /me` (inclui handle e email). */
export interface ApiMeUserDto extends ApiPublicUserDto {
  handle: string
  email?: string | null
}

export function mapApiPublicUserToProfile(dto: ApiPublicUserDto): UserProfile {
  const rating = dto.socialScore
  return {
    id: dto.id,
    name: dto.displayName,
    handle: `@${dto.username}`,
    avatar: dto.avatarUrl,
    rating,
    ratingCount: dto.ratingCount ?? 0,
    unrated: dto.ratingCount === 0,
    headline: (dto.headline ?? '').trim(),
    bio: (dto.bio ?? '').trim(),
    tier: scoreToTier(rating),
  }
}

export function mapApiMeUserToProfile(dto: ApiMeUserDto): UserProfile {
  const base = mapApiPublicUserToProfile(dto)
  return {
    ...base,
    handle: dto.handle.startsWith('@') ? dto.handle : `@${dto.handle.replace(/^@+/, '')}`,
    name: dto.displayName,
    email: dto.email?.trim() ?? '',
  }
}
