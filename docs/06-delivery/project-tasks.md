# Tarefas e progresso do projeto (Gwan Social Reputation)

## Objetivo

Registro **versionado no Git** do que o código **já entrega**, mapeado nas fases do MVP (M1–M5) e nos
épicos (E1–E8). Desde 2026-11-29 este arquivo **não é mais a lista de trabalho**: o que está em
andamento é rastreado no board e nas changes do OpenSpec.

| Onde | O que guarda |
|------|--------------|
| [Gwan Social Board](https://github.com/users/rastamansp/projects/13) | Uma issue por change, com o mesmo id no título — **fonte única do trabalho em andamento** |
| [`openspec/changes/`](../../openspec/changes/) | Proposta, tarefas e requisitos de cada change |
| Este arquivo | O que já está no código, com **data de conferência e evidência** |

**Regras**

1. Item marcado `[x]` cita **a data da conferência e a evidência** (rota, arquivo ou cenário BDD). Item
   sem evidência no código fica `[ ]`, mesmo que a documentação diga outra coisa.
2. Item pendente aponta para a change que o cobre. Trabalho novo nasce como change + issue no board, não
   como linha nova aqui.
3. Ao mudar escopo relevante, alinhar [application-definition.md](../01-architecture-vision/application-definition.md),
   UCs e [matriz](../00-governance/traceability-matrix.md) (governança em
   [release-governance-model.md](../00-governance/release-governance-model.md)).

As rotas abaixo são relativas ao prefixo global **`/api/v1`** (`apps/api/src/main.ts`,
`setGlobalPrefix('api/v1')`). Os cenários BDD estão em `apps/api/test/bdd/features/` e rodam contra
PostgreSQL real (`npm run test:bdd -w apps/api`).

**Atalho na raiz do repositório:** [PROJECT_TASKS.md](../../PROJECT_TASKS.md)

---

## Etapas macro (governança e entrega)

| Etapa | Descrição | Status |
|-------|-----------|--------|
| **ETAPA 1** | Baseline documental, governança TOGAF-pragmática, `.cursorrules` | Concluída |
| **ETAPA 2** | Definição funcional do produto (`application-definition.md`), baseline documental v2.2 | Concluída |
| **ETAPA 3** | Implementação do monorepo e MVP (código + infra local) | Em andamento — ver board |

---

## ETAPA 3 — Implementação (checklist por fase MVP)

Referência: [mvp-roadmap.md](mvp-roadmap.md), [backlog.md](backlog.md).

### M1 — Fundações

- [x] `package.json` raiz com **npm workspaces** (`apps/*`, `packages/*`) — conferido 2026-11-29: `package.json` da raiz
- [x] Compose na raiz + `docker/Dockerfile`: build da web e Nginx (`docker-compose.yml`, `docker-compose-production.yml`) — conferido 2026-11-29. **Não** substitui o Compose M1 com Postgres, Redis, API e worker
- [x] `apps/api`: NestJS em camadas `presentation/http/v1` → `application/use-cases` → `infrastructure/prisma`, prefixo `/api/v1`, Swagger em `/api/` — conferido 2026-11-29: `apps/api/src/main.ts`, 17 use cases em `apps/api/src/application/use-cases/`
- [x] `apps/api`: persistência **PostgreSQL** (Prisma) e **auth JWT** — conferido 2026-11-29: `apps/api/prisma/schema.prisma` (`User`, `RefreshToken`), `apps/api/src/auth/auth.controller.ts`
- [x] Healthcheck da API — conferido 2026-11-29: `GET /health` (`health.controller.ts`), cenário BDD `health.feature` "Serviço disponível"
- [ ] `apps/api`: publicação em fila — **add-reputation-pipeline** ([#6](https://github.com/rastamansp/gwan-social/issues/6))
- [ ] `apps/api`: envelope normativo `{ data, meta }` / `{ error: { code } }` de [api-standards.md](../07-standards/api-standards.md) — sem change; hoje a API devolve JSON direto e o erro padrão do Nest (testado em `errors.feature`)
- [ ] `apps/worker-python`: worker consumindo a fila de reputação — **add-reputation-pipeline** ([#6](https://github.com/rastamansp/gwan-social/issues/6)); não existe no repositório
- [ ] `packages/shared-types` mínimo — sem change; `packages/` não existe (a web declara os próprios tipos em `apps/web/src/lib/api/`)
- [ ] `packages/shared-utils` mínimo (se necessário) — sem change
- [ ] Compose de desenvolvimento com PostgreSQL + Redis + API + web, subindo com um comando — **add-dev-bootstrap** ([#1](https://github.com/rastamansp/gwan-social/issues/1)); hoje `apps/api/docker-compose.yml` sobe só a API e não há Redis em lugar nenhum
- [ ] Documentar a subida local da **stack M1** — **add-dev-bootstrap** ([#1](https://github.com/rastamansp/gwan-social/issues/1))

**Critério de pronto M1:** API com health ✅; worker sobe ❌; Compose funcional ❌; sem regra de negócio em controller ✅ (controllers delegam aos use cases).

### M2 — Identidade e perfil

- [x] UC-AUTH-01 — Registrar usuário — conferido 2026-11-29: `POST /auth/register` (`auth.controller.ts`), `email`/`username` `@unique` em `schema.prisma`, cenário BDD `auth.feature` "Registo, login e GET /me com Bearer"
- [x] UC-AUTH-02 — Login / tokens — conferido 2026-11-29: `POST /api/v1/auth/login`, `POST /auth/refresh` (refresh rotativo, tabela `refresh_tokens`) e `POST /auth/logout` (`auth.controller.ts`), cenário BDD `auth.feature`. Só o login tem cenário BDD; refresh e logout não
- [x] UC-PROF-01 — Visualizar perfil — conferido 2026-11-29: `GET /me` (`session.controller.ts`, coberto por `auth.feature`), `GET /users/:userId`, `GET /users/:userId/posts`, `GET /users/:userId/friends`, `GET /users` (`users.controller.ts`)
- [x] UC-PROF-02 — Atualizar perfil — conferido 2026-11-29: `PATCH /me` (`update-my-profile.use-case.ts`) e `POST /me/avatar` (multipart, `upload-profile-avatar.use-case.ts`). Sem cenário BDD
- [x] Migrations iniciais (`users`, perfil na própria tabela) — conferido 2026-11-29: `apps/api/prisma/migrations/20260220120000_init`, `20260221120000_add_auth`, `20260321130000_add_user_bio`
- [ ] Erros HTTP alinhados ao **alvo** de [api-standards.md](../07-standards/api-standards.md) (`error.code` estável) — sem change. O formato as-is (corpo padrão do Nest) está documentado e testado em `errors.feature`

### M3 — Social + avaliações

- [x] Posts, comentários e feed (fora dos UCs originais, base do produto atual) — conferido 2026-11-29: `GET /feed` (`feed.feature`), `POST /me/posts` (multipart com mídia), `GET /posts/:postId`, `GET /posts/nearby`, `DELETE /posts/:postId`, `POST /posts/:postId/comments`, `DELETE /posts/:postId/comments/:commentId`
- [ ] UC-INT-01 — Registrar interação — **add-interactions** ([#4](https://github.com/rastamansp/gwan-social/issues/4)); não há tabela `interactions` (`Rating.interactionId` existe mas fica sempre nulo)
- [ ] UC-RAT-01 — Submeter avaliação após interação (+ enfileirar recálculo) — **require-interaction-for-rating** ([#5](https://github.com/rastamansp/gwan-social/issues/5)). Hoje existe **avaliação por post**: `POST /posts/:postId/ratings` (`rate-post.use-case.ts`) valida inteiro 1..5, recusa avaliar o próprio post e grava `context_type` fixo — mas não exige interação nem enfileira nada. Sem cenário BDD
- [x] UC-RAT-02 — Listar avaliações recebidas/enviadas — conferido 2026-11-29: `GET /users/:userId/ratings/received` e `GET /users/:userId/ratings/given`, paginados (`users.controller.ts`). Sem cenário BDD
- [ ] Persistência conforme [data-entities.md](../03-data-architecture/data-entities.md) — parcial: `users`, `posts`, `comments`, `ratings`, `friendships`, `post_mentions` existem; faltam `interactions` (**add-interactions**) e `reputation_snapshots`/`reputation_history` (**add-reputation-pipeline**)

### M4 — Reputação assíncrona

Hoje a reputação é **média síncrona** de todas as avaliações recebidas, calculada na requisição por
`SocialScoreService` (`apps/api/src/infrastructure/prisma/social-score.service.ts`, default 4.0 para
quem não tem avaliação), sem contexto, sem `computed_at` e sem histórico. Nada desta fase existe.

- [ ] UC-REP-01 — Worker processa recálculo — **add-reputation-pipeline** ([#6](https://github.com/rastamansp/gwan-social/issues/6))
- [ ] UC-REP-02 — Consultar reputação atual por contexto, com `computed_at` — **add-reputation-read-api** ([#7](https://github.com/rastamansp/gwan-social/issues/7))
- [ ] UC-REP-03 — Histórico de score — **add-reputation-read-api** ([#7](https://github.com/rastamansp/gwan-social/issues/7))
- [ ] Contrato de fila + `schema_version` ([integration-patterns.md](../04-application-architecture/integration-patterns.md)) — **add-reputation-pipeline** ([#6](https://github.com/rastamansp/gwan-social/issues/6))

### M5 — Clientes

- [x] Web React 19 + Vite + Tailwind v4: feed (`/`, abas `?tab=` feed/perfil/pessoas/ranking), `/post/:id`, `/nearby`, `/presentation`, wizard `/user/:id/create-post`, `/login`, `/register`, `/user/:id/edit` — conferido 2026-11-29: `apps/web/src/pages/`
- [x] Docker da web: `docker-compose.yml` (Nginx local), `docker-compose-production.yml` (Traefik), endpoint `/health`, args de build `VITE_*` — conferido 2026-11-29
- [x] `apps/web` — fluxos principais contra `/api/v1` — conferido 2026-11-29: `apps/web/src/lib/api/endpoints.ts`, consumido por páginas e componentes:
  - sessão: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` (`contexts/AuthContext.tsx`), `GET /me` (`contexts/SessionUserContext.tsx`)
  - perfil: `PATCH /me`, `POST /me/avatar` (`pages/EditProfilePage.tsx`); `GET /users/:id`, `/posts`, `/friends`, `/ratings/received`, `/ratings/given` (`components/profile/ProfileFeedLayout.tsx`)
  - feed e post: `GET /feed`, `GET /posts/:id`, `POST /posts/:id/comments`, `DELETE .../comments/:id`, `POST /posts/:id/ratings` (`components/social/FeedPostList.tsx`, `pages/PostPage.tsx`); `DELETE /posts/:id`; `POST /me/posts` (`pages/create-post/CreatePostStepRevisao.tsx`); `GET /posts/nearby` (`pages/NearbyPage.tsx`)
  - sem `VITE_API_URL` a UI social fica vazia e pede a variável — o mock de fixtures saiu do feed (`FeedPostList.tsx`)
- [ ] `apps/mobile` — fluxos principais contra `/api/v1` — sem change; `apps/mobile` não existe
- [ ] Sem cálculo de reputação no cliente — **add-reputation-read-api** ([#7](https://github.com/rastamansp/gwan-social/issues/7)). A web não calcula a média (o `rating` vem da API), mas **ordena o ranking no navegador** (`components/social/Leaderboard.tsx`) a partir da nota global, o que vai contra a invariante de reputação por contexto

### Plataforma, deploy e documentação

- [x] Testes automatizados da API — conferido 2026-11-29: Cucumber em `apps/api/test/bdd/` (`auth`, `errors`, `feed`, `health` — 4 cenários), script `test:bdd` em `apps/api/package.json`
- [ ] CI com build, lint e testes em todo PR — **add-ci-quality-gates** ([#2](https://github.com/rastamansp/gwan-social/issues/2)); não há `.github/workflows/`
- [ ] Ambiente de dev com um comando (`make.ps1`) — **add-dev-bootstrap** ([#1](https://github.com/rastamansp/gwan-social/issues/1))
- [ ] Stack de produção (web + API + worker) no Portainer — **add-production-stack** ([#8](https://github.com/rastamansp/gwan-social/issues/8))
- [ ] Documentação navegável no GitHub Pages — **add-docs-site** ([#9](https://github.com/rastamansp/gwan-social/issues/9))

### Pós-MVP / evolutivo (não bloqueia MVP)

- [ ] UC-ADM-01 — Painel admin mínimo — **add-admin-roles** ([#10](https://github.com/rastamansp/gwan-social/issues/10)); não há papel de usuário no schema
- [ ] UC-MOD-01 — Moderação — sem change

---

## Épicos (mapa)

Espelho de [backlog.md](backlog.md). Marque o épico quando estiver entregue no ambiente alvo.

| Épico | Estado em 2026-11-29 | Changes |
|-------|----------------------|---------|
| E1 — Fundações monorepo e infra local | Parcial: workspaces, API em camadas e health; faltam Redis, worker e bootstrap | add-dev-bootstrap (#1), add-ci-quality-gates (#2) |
| E2 — Autenticação e perfil | **Entregue no código** (UC-AUTH-01/02, UC-PROF-01/02); falta ambiente alvo | — |
| E3 — Interações e avaliações | Parcial: avaliação por post e listagem (UC-RAT-02); faltam interações e a regra de elegibilidade | add-interactions (#4), require-interaction-for-rating (#5) |
| E4 — Pipeline de reputação assíncrona | Não iniciado (média síncrona) | add-reputation-pipeline (#6) |
| E5 — Leitura de reputação e histórico | Não iniciado | add-reputation-read-api (#7) |
| E6 — Clientes web e mobile | Web consome `/api/v1`; mobile não existe | — |
| E8 — Administração (painel mínimo) | Não iniciado | add-admin-roles (#10) |
| E7 — Moderação (pós-MVP) | Não iniciado | — |

- [ ] E1 — Fundações monorepo e infra local
- [ ] E2 — Autenticação e perfil (código pronto; aguarda ambiente alvo — add-production-stack #8)
- [ ] E3 — Interações e avaliações
- [ ] E4 — Pipeline de reputação assíncrona
- [ ] E5 — Leitura de reputação e histórico
- [ ] E6 — Clientes web e mobile
- [ ] E8 — Administração (painel mínimo)
- [ ] E7 — Moderação (pós-MVP)

---

## Histórico de atualizações

| Data | Autor | Notas |
|------|-------|--------|
| 2026-03-20 | — | Criação do rastreador; ETAPAs 1–2 documentais marcadas como concluídas |
| 2026-03-20 | — | `apps/web`: Vite + React + TS + Tailwind; workspaces na raiz |
| 2026-03-20 | — | `apps/web`: react-router, UI your-social-score + componentes Nosedive editorial (`SocialPostCard`, etc.) |
| 2026-03-21 | — | Sincronização documentação TOGAF (baseline 2.1): snapshot as-is vs alvo; npm; Docker raiz; protótipo auth/UI; matriz v2.1 |
| 2026-03-21 | — | Baseline 2.2: `apps/api` no snapshot; matriz v2.2; prefixo `/api/v1`; project-tasks M1 parcial |
| 2026-11-29 | — | Change `align-delivery-tracker` (#3): conferência contra o código; M2 e web marcadas com evidência; pendências ligadas às changes do OpenSpec; acompanhamento passa ao board |
