/** Modos de ordenação da página Ranking (`?rank=`). */

export const RANKING_MODES = [
  {
    id: 'reputation' as const,
    label: 'Reputação',
    hint: 'Ordenado pela média de estrelas recebidas.',
  },
  {
    id: 'volume' as const,
    label: 'Volume',
    hint: 'Quem recebeu mais avaliações.',
  },
  {
    id: 'tier' as const,
    label: 'Nível',
    hint: 'Elite primeiro, depois Premium, Padrão e Baixo; desempate pela média.',
  },
  {
    id: 'engagement' as const,
    label: 'Engajamento',
    hint: 'Nota × log(1 + avaliações): a média pesa mais quando vem de muitas avaliações.',
  },
]

export type RankingMode = (typeof RANKING_MODES)[number]['id']

export const RANKING_MODE_IDS = RANKING_MODES.map((m) => m.id)

export function parseRankingMode(searchParams: URLSearchParams): RankingMode {
  const r = searchParams.get('rank')
  return RANKING_MODE_IDS.includes(r as RankingMode) ? (r as RankingMode) : 'reputation'
}
