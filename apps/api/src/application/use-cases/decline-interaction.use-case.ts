import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../infrastructure/prisma/prisma.service'
import type { InteractionJson } from '../mappers/interaction.mapper'
import { respondToInteraction, type RespondToInteractionInput } from './respond-to-interaction'

/** Destinatário recusa a interação: estado final, não conta como precondição de avaliação. */
@Injectable()
export class DeclineInteractionUseCase {
  constructor(private readonly prisma: PrismaService) {}

  execute(input: RespondToInteractionInput): Promise<InteractionJson> {
    return respondToInteraction(this.prisma, input, 'declined')
  }
}
