# Tarefas do projeto — Gwan Social Reputation

**O trabalho em andamento não é listado aqui.** Ele vive em dois lugares, com o mesmo id:

- **Board:** [Gwan Social Board](https://github.com/users/rastamansp/projects/13) — uma issue por change
- **Changes:** [`openspec/changes/`](openspec/changes/) — proposta, tarefas e requisitos de cada uma

Quer saber o que fazer? Abra o board, escolha uma issue e leia a change de mesmo nome.

## Mapa (épicos E1–E8)

| Épico | Changes |
|-------|---------|
| E1 — Fundações monorepo e infra local | `add-dev-bootstrap` (#1), `add-ci-quality-gates` (#2) |
| E2 — Autenticação e perfil | entregue no código (ver evidência abaixo) |
| E3 — Interações e avaliações | `add-interactions` (#4), `require-interaction-for-rating` (#5) |
| E4 — Pipeline de reputação assíncrona | `add-reputation-pipeline` (#6) |
| E5 — Leitura de reputação e histórico | `add-reputation-read-api` (#7) |
| E6 — Clientes web e mobile | web consome `/api/v1`; mobile sem change |
| E8 — Administração (painel mínimo) | `add-admin-roles` (#10) |
| E7 — Moderação (pós-MVP) | sem change |
| Deploy / documentação | `add-production-stack` (#8), `add-docs-site` (#9) |

## O que já está no código

Checklist M1–M5 com **data de conferência e evidência** (rota, arquivo, cenário BDD):
[docs/06-delivery/project-tasks.md](docs/06-delivery/project-tasks.md).

- **Roadmap MVP:** [docs/06-delivery/mvp-roadmap.md](docs/06-delivery/mvp-roadmap.md)
- **Backlog:** [docs/06-delivery/backlog.md](docs/06-delivery/backlog.md)
- **Documentação:** [docs/README.md](docs/README.md)

**Conferido em 2026-11-29:** a API (`apps/api`, NestJS + Prisma + PostgreSQL) entrega auth
(registro, login, refresh, logout), perfil (`/me`, `/users/:id`), feed, posts, comentários, avaliação
por post e upload de mídia; a web consome essas rotas em `/api/v1`. Não existem interações, reputação
por contexto com histórico, worker, Redis, mobile nem painel admin — cada um tem change no board.
