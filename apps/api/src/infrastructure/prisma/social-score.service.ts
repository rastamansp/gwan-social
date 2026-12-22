import { Injectable } from '@nestjs/common'
import { PrismaService } from './prisma.service'

const DEFAULT_SCORE = 4

/** Reputação de um utilizador: média das avaliações recebidas e quantas são. */
export interface RatingStats {
  /** Média arredondada a uma casa; `4` quando ainda não há avaliações. */
  score: number
  /** Número de avaliações recebidas (`0` = a nota é o valor por omissão, não uma média). */
  count: number
}

/**
 * Reputação “social” derivada da média das avaliações onde o utilizador é o avaliado (`revieweeId`).
 */
@Injectable()
export class SocialScoreService {
  constructor(private readonly prisma: PrismaService) {}

  async statsForUserIds(userIds: string[]): Promise<Map<string, RatingStats>> {
    const unique = [...new Set(userIds.filter(Boolean))]
    const map = new Map<string, RatingStats>()
    for (const id of unique) {
      map.set(id, { score: DEFAULT_SCORE, count: 0 })
    }
    if (unique.length === 0) return map

    const rows = await this.prisma.rating.groupBy({
      by: ['revieweeId'],
      where: { revieweeId: { in: unique } },
      _avg: { value: true },
      _count: { _all: true },
    })

    for (const r of rows) {
      const avg = r._avg.value
      map.set(r.revieweeId, {
        score: avg != null ? Math.round(Number(avg) * 10) / 10 : DEFAULT_SCORE,
        count: r._count._all,
      })
    }
    return map
  }

  async statsForUserId(userId: string): Promise<RatingStats> {
    const map = await this.statsForUserIds([userId])
    return map.get(userId) ?? { score: DEFAULT_SCORE, count: 0 }
  }

  async scoresForUserIds(userIds: string[]): Promise<Map<string, number>> {
    const stats = await this.statsForUserIds(userIds)
    return new Map([...stats].map(([id, s]) => [id, s.score]))
  }
}
