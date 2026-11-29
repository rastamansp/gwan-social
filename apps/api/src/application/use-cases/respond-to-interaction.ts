import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common'
import type { PrismaService } from '../../infrastructure/prisma/prisma.service'
import {
  INTERACTION_INCLUDE,
  interactionToJson,
  type InteractionJson,
} from '../mappers/interaction.mapper'

export type InteractionResponse = 'confirmed' | 'declined'

export type RespondToInteractionInput = {
  interactionId: string
  actorUserId: string
}

/**
 * Regra comum de confirmar/recusar: só o destinatário responde, e só a partir de `pending`.
 * O UPDATE é condicional ao estado (`WHERE status = 'pending'`), então duas respostas simultâneas
 * resultam numa transição e num 409 — nunca em duas transições.
 */
export async function respondToInteraction(
  prisma: PrismaService,
  input: RespondToInteractionInput,
  response: InteractionResponse,
): Promise<InteractionJson> {
  const current = await prisma.interaction.findUnique({
    where: { id: input.interactionId },
    select: { id: true, fromUserId: true, toUserId: true, status: true },
  })
  if (!current) {
    throw new NotFoundException('Interação não encontrada.')
  }
  if (current.toUserId !== input.actorUserId) {
    throw new ForbiddenException(
      current.fromUserId === input.actorUserId
        ? 'Só a outra pessoa pode responder a uma interação que pediste.'
        : 'Só o destinatário pode responder a esta interação.',
    )
  }
  if (current.status !== 'pending') {
    throw new ConflictException(
      `A interação já está ${current.status === 'confirmed' ? 'confirmada' : 'recusada'}; o estado é final.`,
    )
  }

  const now = new Date()
  const { count } = await prisma.interaction.updateMany({
    where: { id: current.id, toUserId: input.actorUserId, status: 'pending' },
    data:
      response === 'confirmed'
        ? { status: 'confirmed', confirmedAt: now }
        : { status: 'declined', declinedAt: now },
  })
  if (count === 0) {
    throw new ConflictException('A interação já foi respondida; o estado é final.')
  }

  const updated = await prisma.interaction.findUniqueOrThrow({
    where: { id: current.id },
    include: INTERACTION_INCLUDE,
  })
  return interactionToJson(updated, input.actorUserId)
}
