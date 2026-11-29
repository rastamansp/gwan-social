# Roadmap do MVP

## Objetivo

Definir **fases do MVP** e critérios de pronto para a primeira entrega utilizável de **Gwan Social Reputation** (definição em [application-definition.md](../01-architecture-vision/application-definition.md)).

## Fases

| Fase | Entregas | Critério de pronto |
|------|----------|--------------------|
| **M1 — Fundações** | Monorepo **npm**, Docker Compose (**Postgres + Redis** + serviços app), esqueleto Nest com camadas; esqueleto worker Python; `shared-types` mínimo | API sobe healthcheck; worker conecta Redis/DB; sem regra de negócio em controller |
| **M2 — Identidade e perfil** | UC-AUTH-01/02, UC-PROF-01/02, migrations iniciais | Fluxo cadastro/login; edição de perfil; erros padronizados |
| **M3 — Social + avaliações** | UC-INT-01, UC-RAT-01/02 | Interações e ratings persistidos; job enfileirado ao avaliar |
| **M4 — Reputação assíncrona** | UC-REP-01/02/03 | Worker atualiza snapshots/histórico; leitura via API com `computed_at` |
| **M5 — Clientes** | `web` e `mobile` consumindo **`/api/v1`** | Telas principais alinhadas aos UC; sem lógica de score no cliente |

## Estado atual (conferido no código em 2026-11-29)

| Fase | Estado | O que falta | Changes |
|------|--------|-------------|---------|
| **M1** | Parcial | Redis, worker, Compose único de dev e bootstrap; CI | add-dev-bootstrap (#1), add-ci-quality-gates (#2) |
| **M2** | **Pronta no código** — `/api/v1/auth/register\|login\|refresh\|logout`, `GET/PATCH /me`, `POST /me/avatar`, `GET /users/:userId`; cenário BDD `auth.feature` | Erros no formato **alvo** de `api-standards.md` (hoje: corpo padrão do Nest, testado em `errors.feature`) | — |
| **M3** | Parcial — avaliação **por post** (`POST /posts/:postId/ratings`) e listagem recebidas/enviadas | Interações; exigir interação antes de avaliar; enfileirar recálculo | add-interactions (#4), require-interaction-for-rating (#5) |
| **M4** | Não iniciada — reputação é média síncrona (`SocialScoreService`) | Fila, worker, snapshots e histórico por contexto, leitura com `computed_at` | add-reputation-pipeline (#6), add-reputation-read-api (#7) |
| **M5** | Parcial — a **web** consome `/api/v1` | Mobile; ranking deixar de ser ordenado no navegador sobre nota global | add-reputation-read-api (#7) |

Evidência por item em [project-tasks.md](project-tasks.md); trabalho em andamento no
[Gwan Social Board](https://github.com/users/rastamansp/projects/13). Publicação em produção:
add-production-stack (#8).

## Fora do escopo do MVP

- Moderação completa (UC-MOD-01)  
- Antifraude avançado e ranking global complexo (base em UC-OPS-01 evolutivo)

Testes automatizados **não** estão fora do escopo: a API já tem testes BDD (Cucumber, contra
PostgreSQL real, em `apps/api/test/bdd/`), e o gate de CI é a change add-ci-quality-gates (#2).

## Dependências críticas

- Contrato de fila estável entre Node e Python ([integration-patterns.md](../04-application-architecture/integration-patterns.md))  
- Modelo de dados para snapshots/histórico ([data-entities.md](../03-data-architecture/data-entities.md))

## Roadmap evolutivo (pós-MVP)

| Onda | Foco | Exemplos |
|------|------|----------|
| **v2** | Experiência e escala | UI completa web+mobile, índices e otimização de leitura |
| **v3** | Confiança e segurança | Moderação UC-MOD-01, apelações, auditoria expandida |
| **v4** | Inteligência operacional | Antifraude/ranking avançado, observabilidade, filas externas se necessário |
| **Contínua** | Plataforma | OIDC/SSO (ADR), ampliar a cobertura de testes, multi-região |

Cada onda deve passar pelo [release-governance-model.md](../00-governance/release-governance-model.md).

## Marcos para comunicação (LinkedIn)

Ver [devlog-strategy.md](../08-linkedin/devlog-strategy.md) — sugerido: post ao fechar M2, M4 e no release MVP.
