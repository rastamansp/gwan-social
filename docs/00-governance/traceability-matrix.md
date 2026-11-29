# Matriz de rastreabilidade

## Objetivo

Ligar **objetivo de negócio** → **módulo / caso de uso** → **dados principais** → **tecnologia**, permitindo evolução por release sem perder o fio condutor.

## Legenda

- **Objetivo:** resultado de negócio desejado.  
- **UC:** identificador em [use-cases.md](../04-application-architecture/use-cases.md).  
- **Dados:** entidades/agregados em [data-entities.md](../03-data-architecture/data-entities.md).  
- **Tech:** componentes em [application-components.md](../04-application-architecture/application-components.md).

## Matriz (baseline v2.2)

| Objetivo de negócio | UC(s) | Dados | Tecnologia |
|---------------------|-------|-------|------------|
| Usuário autenticado de forma segura | UC-AUTH-01, UC-AUTH-02 | `users`, `sessions` / credenciais | `apps/api`, PostgreSQL, Redis (sessão/rate) |
| Perfil visível e editável | UC-PROF-01, UC-PROF-02 | `profiles` | `apps/api`, PostgreSQL; `web`, `mobile` |
| Interações entre usuários registradas | UC-INT-01 | `interactions` | `apps/api`, PostgreSQL |
| Avaliações entre usuários com regras explícitas | UC-RAT-01, UC-RAT-02 | `ratings` | `apps/api`, PostgreSQL |
| Reputação global e contextual calculada | UC-REP-01, UC-REP-02 | `reputation_snapshots`, `reputation_history` | `worker-python`, PostgreSQL, Redis fila |
| Histórico de score auditável | UC-REP-03 | `reputation_history` | `apps/api` leitura; `worker-python` escrita assíncrona |
| Operações administrativas mínimas (painel) | UC-ADM-01 (evolutivo) | agregados existentes + auditoria futura | `web`, `apps/api` (papel admin) |
| Processamento assíncrono antifraude/ranking (evolutivo) | UC-OPS-01 | filas + tabelas de resultado | `worker-python`, Redis |
| Denúncias e apelações (futuro) | UC-MOD-01 (planejado) | `reports`, `appeals` | `apps/api` + `worker-python` (futuro) |

## Estado por UC e change que o cobre (conferido no código em 2026-11-29)

Cada UC pendente aponta para a change do OpenSpec (`openspec/changes/<id>/`) e a issue de mesmo id no
[Gwan Social Board](https://github.com/users/rastamansp/projects/13). Rotas relativas a `/api/v1`.

| UC | Estado | Evidência no código | Change |
|----|--------|---------------------|--------|
| UC-AUTH-01 | Entregue | `POST /auth/register`; BDD `auth.feature` | — |
| UC-AUTH-02 | Entregue | `POST /auth/login`, `/auth/refresh`, `/auth/logout`; BDD `auth.feature` (login) | — |
| UC-PROF-01 | Entregue | `GET /me`, `GET /users/:userId` | — |
| UC-PROF-02 | Entregue | `PATCH /me`, `POST /me/avatar` | — |
| UC-INT-01 | Pendente | não há tabela `interactions` | `add-interactions` ([#4](https://github.com/rastamansp/gwan-social/issues/4)) |
| UC-RAT-01 | Parcial | `POST /posts/:postId/ratings` (1..5, sem autoavaliação) — não exige interação nem enfileira recálculo | `require-interaction-for-rating` ([#5](https://github.com/rastamansp/gwan-social/issues/5)) |
| UC-RAT-02 | Entregue (rever com #5) | `GET /users/:userId/ratings/received` e `/given` | `require-interaction-for-rating` ([#5](https://github.com/rastamansp/gwan-social/issues/5)) |
| UC-REP-01 | Pendente | reputação é média síncrona em `SocialScoreService`; sem fila nem worker | `add-reputation-pipeline` ([#6](https://github.com/rastamansp/gwan-social/issues/6)) |
| UC-REP-02 | Pendente | sem `reputation_snapshots` nem `computed_at` | `add-reputation-read-api` ([#7](https://github.com/rastamansp/gwan-social/issues/7)) |
| UC-REP-03 | Pendente | sem `reputation_history` | `add-reputation-read-api` ([#7](https://github.com/rastamansp/gwan-social/issues/7)) |
| UC-ADM-01 | Pendente | sem papel de usuário no schema | `add-admin-roles` ([#10](https://github.com/rastamansp/gwan-social/issues/10)) |
| UC-OPS-01 | Pendente (evolutivo) | — | sem change |
| UC-MOD-01 | Pendente (futuro) | — | sem change |

Fora dos UCs, mas no caminho do MVP:

| Tema | Change |
|------|--------|
| E1 — ambiente de dev com um comando (PostgreSQL + Redis + API + web) | `add-dev-bootstrap` ([#1](https://github.com/rastamansp/gwan-social/issues/1)) |
| E1 — build, lint e testes em todo PR | `add-ci-quality-gates` ([#2](https://github.com/rastamansp/gwan-social/issues/2)) |
| Deploy — stack de produção no Portainer | `add-production-stack` ([#8](https://github.com/rastamansp/gwan-social/issues/8)) |
| Documentação navegável (GitHub Pages) | `add-docs-site` ([#9](https://github.com/rastamansp/gwan-social/issues/9)) |

Evidência detalhada em [project-tasks.md](../06-delivery/project-tasks.md). Ver também
[use-cases.md](../04-application-architecture/use-cases.md).

## Manutenção

- A cada release que altere escopo: atualizar linhas afetadas e revisar [docs/README.md](../README.md) versão se necessário.  
- Novos objetivos exigem nova linha ou revisão de UC existente.
