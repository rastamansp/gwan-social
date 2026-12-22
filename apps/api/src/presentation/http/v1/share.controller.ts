import { Controller, Get, Header, NotFoundException, Param } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiProduces, ApiTags } from '@nestjs/swagger'
import { GetShareMetaUseCase } from '../../../application/use-cases/get-share-meta.use-case'
import { ResolveUserRefUseCase } from '../../../application/use-cases/resolve-user-ref.use-case'
import { publicWebBase } from '../../../config'
import { renderShareHtml } from '../share/share-html'

const SHARE_CACHE = 'public, max-age=300'

/**
 * Pré-visualização de link para robôs (WhatsApp, Telegram, LinkedIn, X…). O nginx da web
 * encaminha `/post/:id` e `/user/:id` para cá quando o User-Agent é de um robô de prévia;
 * pessoas continuam recebendo o SPA. 404 faz o nginx cair na prévia genérica do site.
 */
@ApiTags('Sistema')
@Controller('share')
export class ShareController {
  constructor(
    private readonly shareMeta: GetShareMetaUseCase,
    private readonly resolveUserRef: ResolveUserRefUseCase,
    private readonly config: ConfigService,
  ) {}

  private webBase(): string {
    return publicWebBase(this.config.get<string>('PUBLIC_WEB_URL'), this.config.get<string>('CORS_ORIGINS'))
  }

  @Get('post/:postId')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', SHARE_CACHE)
  @ApiOperation({ summary: 'HTML com metas Open Graph de um post público (robôs de prévia)' })
  @ApiProduces('text/html')
  @ApiOkResponse({ description: 'HTML mínimo com `og:*` e `twitter:*`.' })
  @ApiNotFoundResponse({ description: 'Post inexistente ou não público.' })
  async post(@Param('postId') postId: string): Promise<string> {
    const meta = await this.shareMeta.forPost(postId)
    if (!meta) throw new NotFoundException('Post não encontrado')
    return renderShareHtml(meta, this.webBase())
  }

  @Get('user/:userId')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @Header('Cache-Control', SHARE_CACHE)
  @ApiOperation({ summary: 'HTML com metas Open Graph de um perfil (robôs de prévia)' })
  @ApiProduces('text/html')
  @ApiOkResponse({ description: 'HTML mínimo com `og:*` e `twitter:*`.' })
  @ApiNotFoundResponse({ description: 'Perfil inexistente.' })
  async user(@Param('userId') userRef: string): Promise<string> {
    const userId = await this.resolveUserRef.execute(userRef)
    const meta = userId ? await this.shareMeta.forProfile(userId) : null
    if (!meta) throw new NotFoundException('Utilizador não encontrado')
    return renderShareHtml(meta, this.webBase())
  }
}
