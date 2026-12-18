import { Injectable } from '@nestjs/common'
import { mergedPostBody } from '../../lib/merge-post-body'
import { PrismaService } from '../../infrastructure/prisma/prisma.service'
import { SocialScoreService } from '../../infrastructure/prisma/social-score.service'

/**
 * Dados da pré-visualização de link (Open Graph) de um post ou perfil.
 * Lidos por robôs de prévia (WhatsApp, Telegram, LinkedIn…), que não executam JavaScript:
 * o nginx da web encaminha esses robôs para `GET /share/...` em vez de servir o SPA.
 */
export interface ShareMeta {
  kind: 'post' | 'profile'
  /** Caminho no site, ex.: `/post/abc` — a base pública é acrescentada na renderização. */
  path: string
  title: string
  description: string
  /** URL absoluta da imagem, ou `null` para usar a imagem padrão do site. */
  imageUrl: string | null
  imageAlt: string
}

const DESCRIPTION_MAX = 200
const TITLE_MAX = 90

function truncate(text: string, max: number): string {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  return `${t.slice(0, max - 1).trimEnd()}…`
}

/** Só imagens públicas em HTTPS: o robô não segue `http://` nem URL relativa. */
function httpsOrNull(url: string | null | undefined): string | null {
  return url && /^https:\/\//i.test(url) ? url : null
}

/**
 * O WhatsApp descarta imagem de prévia acima de ~300 KB. Imagens do Unsplash (seed de
 * demonstração) aceitam parâmetros de tamanho, então pedimos 800×420 em JPEG (~40–100 KB).
 * Demais URLs (uploads no MinIO) seguem como estão.
 */
export function previewImageUrl(url: string | null): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.hostname !== 'images.unsplash.com') return url
    for (const [k, v] of Object.entries({ w: '800', h: '420', fit: 'crop', q: '70', fm: 'jpg', auto: 'format' })) {
      u.searchParams.set(k, v)
    }
    u.searchParams.delete('crop')
    return u.toString()
  } catch {
    return url
  }
}

function formatStars(avg: number): string {
  return avg.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

@Injectable()
export class GetShareMetaUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly socialScores: SocialScoreService,
  ) {}

  /** `null` quando o post não existe ou não é público — a prévia fica a genérica do site. */
  async forPost(postId: string): Promise<ShareMeta | null> {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: true,
        media: { orderBy: { position: 'asc' }, take: 1 },
      },
    })
    if (!post || post.visibility !== 'public') return null

    const ratings = await this.prisma.rating.aggregate({
      where: { postId },
      _avg: { value: true },
      _count: { _all: true },
    })

    const body = mergedPostBody({ content: post.content })
    const [firstLine = '', ...rest] = body.split('\n').map((l) => l.trim()).filter(Boolean)
    const name = post.author.displayName

    const title = firstLine ? `${truncate(firstLine, TITLE_MAX)} — ${name}` : `Publicação de ${name}`
    const parts: string[] = []
    if (rest.length) parts.push(truncate(rest.join(' '), DESCRIPTION_MAX))
    const count = ratings._count._all
    if (count > 0 && ratings._avg.value != null) {
      parts.push(`★ ${formatStars(ratings._avg.value)} (${count} ${count === 1 ? 'avaliação' : 'avaliações'})`)
    }
    if (!parts.length) parts.push(`Veja a publicação de ${name} no Gwan Social.`)

    const media = post.media[0]
    return {
      kind: 'post',
      path: `/post/${post.id}`,
      title,
      description: parts.join(' · '),
      imageUrl: previewImageUrl(httpsOrNull(media?.url)) ?? httpsOrNull(post.author.avatarUrl),
      imageAlt: media?.alt?.trim() || `Publicação de ${name}`,
    }
  }

  async forProfile(userId: string): Promise<ShareMeta | null> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } })
    if (!user) return null

    const [scoreMap, postCount] = await Promise.all([
      this.socialScores.scoresForUserIds([user.id]),
      this.prisma.post.count({ where: { authorId: user.id, visibility: 'public' } }),
    ])
    const score = scoreMap.get(user.id) ?? 4

    const parts: string[] = []
    if (user.headline?.trim()) parts.push(truncate(user.headline, DESCRIPTION_MAX))
    parts.push(`Reputação ★ ${formatStars(score)}`)
    parts.push(`${postCount} ${postCount === 1 ? 'publicação' : 'publicações'}`)

    return {
      kind: 'profile',
      path: `/user/${user.id}`,
      title: `${truncate(user.displayName, TITLE_MAX)} (@${user.username}) · Gwan Social`,
      description: parts.join(' · '),
      imageUrl: httpsOrNull(user.avatarUrl),
      imageAlt: `Foto de perfil de ${user.displayName}`,
    }
  }
}
