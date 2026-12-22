import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../infrastructure/prisma/prisma.service'
import { SocialScoreService } from '../../infrastructure/prisma/social-score.service'
import { publicUserFromPrisma, type PublicProfileDto } from '../mappers/profile.mappers'

@Injectable()
export class GetUserProfileUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly socialScores: SocialScoreService,
  ) {}

  async execute(userId: string): Promise<PublicProfileDto | null> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } })
    if (!user) return null
    return publicUserFromPrisma(user, await this.socialScores.statsForUserId(userId))
  }
}
