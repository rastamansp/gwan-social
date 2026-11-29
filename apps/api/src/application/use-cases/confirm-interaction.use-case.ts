import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../infrastructure/prisma/prisma.service'
import type { InteractionJson } from '../mappers/interaction.mapper'
import { respondToInteraction, type RespondToInteractionInput } from './respond-to-interaction'

/** Destinatário confirma a interação: passa a valer como precondição de avaliação. */
@Injectable()
export class ConfirmInteractionUseCase {
  constructor(private readonly prisma: PrismaService) {}

  execute(input: RespondToInteractionInput): Promise<InteractionJson> {
    return respondToInteraction(this.prisma, input, 'confirmed')
  }
}
