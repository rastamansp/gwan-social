import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { randomUUID } from 'node:crypto'
import { PrismaService } from '../../infrastructure/prisma/prisma.service'
import {
  INTERACTION_INCLUDE,
  interactionToJson,
  type InteractionJson,
} from '../mappers/interaction.mapper'
import {
  INTERACTION_CONTEXT_TYPES,
  INTERACTION_SOURCE_MAX_LENGTH,
  isInteractionContextType,
} from '../shared/interaction-catalog'

export type RequestInteractionInput = {
  fromUserId: string
  toUserId: string
  contextType: string
  source?: string | null
}

/**
 * UC-INT-01 — pedir o registo de uma interação. Nasce `pending`; só vale como precondição de
 * avaliação depois de o destinatário confirmar.
 */
@Injectable()
export class RequestInteractionUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(input: RequestInteractionInput): Promise<InteractionJson> {
    const toUserId = input.toUserId?.trim() ?? ''
    if (!toUserId) {
      throw new BadRequestException('Indica a pessoa com quem interagiste (toUserId).')
    }
    if (toUserId === input.fromUserId) {
      throw new BadRequestException('Não é possível registar uma interação consigo mesmo.')
    }
    if (!isInteractionContextType(input.contextType)) {
      throw new BadRequestException(
        `Contexto inválido. Usa um de: ${INTERACTION_CONTEXT_TYPES.join(', ')}.`,
      )
    }

    const sourceRaw = typeof input.source === 'string' ? input.source.trim() : ''
    if (sourceRaw.length > INTERACTION_SOURCE_MAX_LENGTH) {
      throw new BadRequestException(
        `A origem deve ter no máximo ${INTERACTION_SOURCE_MAX_LENGTH} caracteres.`,
      )
    }
    const source = sourceRaw.length > 0 ? sourceRaw : null

    const [from, to] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: input.fromUserId }, select: { id: true } }),
      this.prisma.user.findUnique({ where: { id: toUserId }, select: { id: true } }),
    ])
    if (!from) {
      throw new NotFoundException('Utilizador do token não existe na base.')
    }
    if (!to) {
      throw new NotFoundException('Utilizador não encontrado.')
    }

    const pendingSame = await this.prisma.interaction.findFirst({
      where: {
        fromUserId: input.fromUserId,
        toUserId,
        contextType: input.contextType,
        status: 'pending',
      },
      select: { id: true },
    })
    if (pendingSame) {
      throw new ConflictException(
        'Já existe um pedido pendente com esta pessoa neste contexto; aguarda a resposta.',
      )
    }

    const created = await this.prisma.interaction.create({
      data: {
        id: randomUUID(),
        fromUserId: input.fromUserId,
        toUserId,
        contextType: input.contextType,
        source,
        status: 'pending',
      },
      include: INTERACTION_INCLUDE,
    })
    return interactionToJson(created, input.fromUserId)
  }
}
