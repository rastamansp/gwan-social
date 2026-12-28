import type { Post, UserProfile } from '@/data/legacyFeed.types'

/**
 * Texto mostrado no lugar da nota (e do nível, num perfil) de quem ainda não recebeu
 * avaliações — perfil ou publicação.
 */
export const NO_RATINGS_LABEL = 'Sem avaliações ainda'

/**
 * A API confirmou zero avaliações: a nota é o valor por omissão (4.0 num perfil, 0 numa
 * publicação), não uma média.
 */
export function isUnrated(subject: Pick<UserProfile, 'unrated'> | Pick<Post, 'unrated'>): boolean {
  return subject.unrated === true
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
