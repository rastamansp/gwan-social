import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional, IsString } from 'class-validator'
import { INTERACTION_CONTEXT_TYPES } from '../../../../application/shared/interaction-catalog'

/**
 * Corpo de `POST /interactions`. Só a forma é validada aqui; o catálogo de contextos, a
 * auto-interação e o tamanho da origem são regra do `RequestInteractionUseCase`.
 */
export class RequestInteractionDto {
  @ApiProperty({ example: 'user_002', description: 'Pessoa com quem interagiste (destinatário).' })
  @IsString({ message: 'toUserId deve ser texto.' })
  @IsNotEmpty({ message: 'toUserId é obrigatório.' })
  toUserId!: string

  @ApiProperty({
    enum: INTERACTION_CONTEXT_TYPES,
    example: 'collaboration',
    description: 'Contexto da interação (catálogo fechado no MVP).',
  })
  @IsString({ message: 'contextType deve ser texto.' })
  @IsNotEmpty({ message: 'contextType é obrigatório.' })
  contextType!: string

  @ApiPropertyOptional({
    nullable: true,
    maxLength: 200,
    example: 'post_001',
    description: 'Origem opcional da interação (ex.: id de um post).',
  })
  @IsOptional()
  @IsString({ message: 'source deve ser texto.' })
  source?: string | null
}
