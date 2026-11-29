import { BadRequestException, Injectable } from '@nestjs/common'
import type { Prisma } from '@prisma/client'
import { PrismaService } from '../../infrastructure/prisma/prisma.service'
import {
  INTERACTION_INCLUDE,
  interactionToJson,
  type InteractionJson,
} from '../mappers/interaction.mapper'
import {
  INTERACTION_CONTEXT_TYPES,
  INTERACTION_DIRECTIONS,
  INTERACTION_STATUSES,
  isInteractionContextType,
  isInteractionDirection,
  isInteractionStatus,
} from '../shared/interaction-catalog'
import { clampLimit, paginateByIndex, type PaginatedResult } from '../shared/pagination'

export type ListMyInteractionsInput = {
  userId: string
  status?: string
  context?: string
  direction?: string
  limit?: string
  cursor?: string
}

function blankToUndefined(v: string | undefined): string | undefined {
  const t = v?.trim()
  return t ? t : undefined
}

/** Interações em que o utilizador é origem ou destino, mais recentes primeiro. */
@Injectable()
export class ListMyInteractionsUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(input: ListMyInteractionsInput): Promise<PaginatedResult<InteractionJson>> {
    const status = blankToUndefined(input.status)
    const context = blankToUndefined(input.context)
    const direction = blankToUndefined(input.direction)

    if (status !== undefined && !isInteractionStatus(status)) {
      throw new BadRequestException(`Estado inválido. Usa um de: ${INTERACTION_STATUSES.join(', ')}.`)
    }
    if (context !== undefined && !isInteractionContextType(context)) {
      throw new BadRequestException(
        `Contexto inválido. Usa um de: ${INTERACTION_CONTEXT_TYPES.join(', ')}.`,
      )
    }
    if (direction !== undefined && !isInteractionDirection(direction)) {
      throw new BadRequestException(
        `Direção inválida. Usa um de: ${INTERACTION_DIRECTIONS.join(', ')}.`,
      )
    }

    const participant: Prisma.InteractionWhereInput =
      direction === 'sent'
        ? { fromUserId: input.userId }
        : direction === 'received'
          ? { toUserId: input.userId }
          : { OR: [{ fromUserId: input.userId }, { toUserId: input.userId }] }

    const rows = await this.prisma.interaction.findMany({
      where: {
        ...participant,
        ...(status ? { status } : {}),
        ...(context ? { contextType: context } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      include: INTERACTION_INCLUDE,
    })

    const items = rows.map((r) => interactionToJson(r, input.userId))
    return paginateByIndex(items, input.cursor, clampLimit(input.limit))
  }
}
