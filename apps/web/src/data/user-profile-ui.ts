import type { UserProfile } from '@/data/legacyFeed.types'

/** Texto mostrado no lugar da nota e do nível de quem ainda não recebeu avaliações. */
export const NO_RATINGS_LABEL = 'Sem avaliações ainda'

/** A API confirmou zero avaliações: a nota é o valor por omissão, não uma média. */
export function isUnrated(user: Pick<UserProfile, 'unrated'>): boolean {
  return user.unrated === true
}

export function getTierColor(tier: UserProfile['tier']) {
  switch (tier) {
    case 'elite':
      return 'text-rating-gold'
    case 'premium':
      return 'text-primary'
    case 'standard':
      return 'text-muted-foreground'
    case 'low':
      return 'text-rating-low'
  }
}

export function getTierLabel(tier: UserProfile['tier']) {
  switch (tier) {
    case 'elite':
      return 'Elite'
    case 'premium':
      return 'Premium'
    case 'standard':
      return 'Padrão'
    case 'low':
      return 'Baixo'
  }
}
