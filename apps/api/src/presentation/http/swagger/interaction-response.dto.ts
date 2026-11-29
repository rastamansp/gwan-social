import { ApiProperty } from '@nestjs/swagger'
import {
  INTERACTION_CONTEXT_TYPES,
  INTERACTION_DIRECTIONS,
  INTERACTION_STATUSES,
} from '../../../application/shared/interaction-catalog'

export class InteractionCounterpartDto {
  @ApiProperty({ example: 'user_002' })
  id!: string

  @ApiProperty({ example: 'hollystephens' })
  username!: string

  @ApiProperty({ example: 'Holly Stephens' })
  displayName!: string

  @ApiProperty({ description: 'URL do avatar; string vazia se não houver.' })
  avatarUrl!: string
}

/** Interação entre dois utilizadores (`/interactions`, `/me/interactions`). */
export class InteractionDto {
  @ApiProperty({ format: 'uuid' })
  id!: string

  @ApiProperty({ description: 'Quem pediu o registo.' })
  fromUserId!: string

  @ApiProperty({ description: 'Destinatário: o único que confirma ou recusa.' })
  toUserId!: string

  @ApiProperty({ enum: INTERACTION_CONTEXT_TYPES })
  contextType!: string

  @ApiProperty({ nullable: true, description: 'Origem opcional (ex.: id de post).' })
  source!: string | null

  @ApiProperty({ enum: INTERACTION_STATUSES })
  status!: string

  @ApiProperty({ description: 'ISO 8601' })
  createdAt!: string

  @ApiProperty({ nullable: true, description: 'ISO 8601; preenchido ao confirmar.' })
  confirmedAt!: string | null

  @ApiProperty({ nullable: true, description: 'ISO 8601; preenchido ao recusar.' })
  declinedAt!: string | null

  @ApiProperty({
    enum: INTERACTION_DIRECTIONS,
    description: '`sent` se o utilizador autenticado pediu; `received` se é o destinatário.',
  })
  direction!: string

  @ApiProperty({ type: InteractionCounterpartDto, description: 'A outra pessoa da interação.' })
  counterpart!: InteractionCounterpartDto
}

export class PaginatedInteractionDto {
  @ApiProperty({ type: [InteractionDto] })
  items!: InteractionDto[]

  @ApiProperty({ nullable: true, example: 'eyJpIjoyMH0' })
  nextCursor!: string | null

  @ApiProperty()
  hasMore!: boolean
}
