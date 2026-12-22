import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../infrastructure/prisma/prisma.service'

/** Mesma normalização do registo e do login: sem espaços, minúsculas, sem o `@` do handle. */
export function normalizeUsernameRef(ref: string): string {
  return ref.trim().replace(/^@/, '').toLowerCase()
}

/**
 * Converte a referência de utilizador de uma URL (`/users/:userId`, `/share/user/:userId`)
 * no id interno. Aceita o id ou o nome de utilizador (`demo`, `@demo`), para que
 * `/user/demo` funcione como `/user/<uuid>`.
 *
 * O id tem precedência: se alguém registar como nome de utilizador o id de outra conta,
 * a URL continua a abrir a conta dona daquele id.
 */
@Injectable()
export class ResolveUserRefUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(ref: string): Promise<string | null> {
    const raw = ref.trim()
    if (!raw) return null

    const byId = await this.prisma.user.findUnique({ where: { id: raw }, select: { id: true } })
    if (byId) return byId.id

    const username = normalizeUsernameRef(raw)
    if (!username) return null
    const byUsername = await this.prisma.user.findUnique({
      where: { username },
      select: { id: true },
    })
    return byUsername?.id ?? null
  }
}
