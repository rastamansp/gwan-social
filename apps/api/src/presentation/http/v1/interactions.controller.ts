import { Body, Controller, Get, HttpCode, Param, Post, Query, Req } from '@nestjs/common'
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger'
import type { Request } from 'express'
import { MeService } from '../../../auth/me.service'
import {
  INTERACTION_CONTEXT_TYPES,
  INTERACTION_DIRECTIONS,
  INTERACTION_STATUSES,
} from '../../../application/shared/interaction-catalog'
import { ConfirmInteractionUseCase } from '../../../application/use-cases/confirm-interaction.use-case'
import { DeclineInteractionUseCase } from '../../../application/use-cases/decline-interaction.use-case'
import { ListMyInteractionsUseCase } from '../../../application/use-cases/list-my-interactions.use-case'
import { RequestInteractionUseCase } from '../../../application/use-cases/request-interaction.use-case'
import { HttpExceptionResponseDto } from '../swagger/error-responses.dto'
import { InteractionDto, PaginatedInteractionDto } from '../swagger/interaction-response.dto'
import { RequestInteractionDto } from './dto/request-interaction.dto'

const unauthorized = { description: 'Token em falta ou inválido.', type: HttpExceptionResponseDto }

@ApiTags('Interações')
@ApiBearerAuth()
@Controller()
export class InteractionsController {
  constructor(
    private readonly meService: MeService,
    private readonly requestInteraction: RequestInteractionUseCase,
    private readonly confirmInteraction: ConfirmInteractionUseCase,
    private readonly declineInteraction: DeclineInteractionUseCase,
    private readonly listMyInteractions: ListMyInteractionsUseCase,
  ) {}

  @Post('interactions')
  @ApiOperation({
    summary: 'Registar interação',
    description:
      'Requer Bearer. Pede o registo de uma interação com outra pessoa num contexto do catálogo. Nasce `pending` e só vale depois de o destinatário confirmar.',
  })
  @ApiBody({ type: RequestInteractionDto })
  @ApiCreatedResponse({ description: 'Interação criada em `pending`.', type: InteractionDto })
  @ApiBadRequestResponse({
    description: 'Auto-interação, contexto fora do catálogo ou corpo inválido.',
    type: HttpExceptionResponseDto,
  })
  @ApiUnauthorizedResponse(unauthorized)
  @ApiNotFoundResponse({ description: 'Destinatário inexistente.', type: HttpExceptionResponseDto })
  @ApiConflictResponse({
    description: 'Já existe pedido pendente com essa pessoa nesse contexto.',
    type: HttpExceptionResponseDto,
  })
  async create(@Req() req: Request, @Body() dto: RequestInteractionDto) {
    const userId = await this.meService.requireUserIdFromBearer(req.headers.authorization)
    return this.requestInteraction.execute({
      fromUserId: userId,
      toUserId: dto.toUserId,
      contextType: dto.contextType,
      source: dto.source ?? null,
    })
  }

  @Post('interactions/:id/confirm')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Confirmar interação',
    description: 'Requer Bearer. Só o destinatário confirma, e só a partir de `pending`.',
  })
  @ApiOkResponse({ description: 'Interação `confirmed`.', type: InteractionDto })
  @ApiUnauthorizedResponse(unauthorized)
  @ApiForbiddenResponse({
    description: 'Quem pediu ou um terceiro tentou responder.',
    type: HttpExceptionResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Interação inexistente.', type: HttpExceptionResponseDto })
  @ApiConflictResponse({ description: 'A interação já está num estado final.', type: HttpExceptionResponseDto })
  async confirm(@Req() req: Request, @Param('id') id: string) {
    const userId = await this.meService.requireUserIdFromBearer(req.headers.authorization)
    return this.confirmInteraction.execute({ interactionId: id, actorUserId: userId })
  }

  @Post('interactions/:id/decline')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Recusar interação',
    description: 'Requer Bearer. Só o destinatário recusa, e só a partir de `pending`.',
  })
  @ApiOkResponse({ description: 'Interação `declined`.', type: InteractionDto })
  @ApiUnauthorizedResponse(unauthorized)
  @ApiForbiddenResponse({
    description: 'Quem pediu ou um terceiro tentou responder.',
    type: HttpExceptionResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Interação inexistente.', type: HttpExceptionResponseDto })
  @ApiConflictResponse({ description: 'A interação já está num estado final.', type: HttpExceptionResponseDto })
  async decline(@Req() req: Request, @Param('id') id: string) {
    const userId = await this.meService.requireUserIdFromBearer(req.headers.authorization)
    return this.declineInteraction.execute({ interactionId: id, actorUserId: userId })
  }

  @Get('me/interactions')
  @ApiOperation({
    summary: 'As minhas interações',
    description:
      'Requer Bearer. Interações pedidas e recebidas, mais recentes primeiro. Filtros opcionais por estado, contexto e direção.',
  })
  @ApiQuery({ name: 'status', required: false, enum: INTERACTION_STATUSES })
  @ApiQuery({ name: 'context', required: false, enum: INTERACTION_CONTEXT_TYPES })
  @ApiQuery({ name: 'direction', required: false, enum: INTERACTION_DIRECTIONS })
  @ApiQuery({ name: 'limit', required: false, description: 'Itens por página (1–50; omissão 20).' })
  @ApiQuery({ name: 'cursor', required: false, description: 'Cursor opaco da página seguinte.' })
  @ApiOkResponse({ description: 'Página de interações.', type: PaginatedInteractionDto })
  @ApiBadRequestResponse({ description: 'Filtro com valor fora do catálogo.', type: HttpExceptionResponseDto })
  @ApiUnauthorizedResponse(unauthorized)
  async listMine(
    @Req() req: Request,
    @Query('status') status?: string,
    @Query('context') context?: string,
    @Query('direction') direction?: string,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    const userId = await this.meService.requireUserIdFromBearer(req.headers.authorization)
    return this.listMyInteractions.execute({ userId, status, context, direction, limit, cursor })
  }
}
