# add-interactions — Registrar que duas pessoas interagiram, e em que contexto

## Why

A regra central do produto é "só se avalia alguém depois de uma interação registrada", e hoje não
existe interação: a tabela `ratings` tem `interaction_id`, mas nenhuma tabela a que ele aponte. Sem
interação não há como restringir avaliação nem medir reputação por contexto. É o UC-INT-01 (épico E3,
história H4) e pré-requisito de `require-interaction-for-rating`.

## What Changes

- Modelo `Interaction` (`interactions`): quem iniciou, a outra pessoa, `context_type`, origem
  opcional (ex.: post), estado (`pending` / `confirmed` / `declined`), datas. Índices por
  `from_user_id`, `to_user_id` e `created_at`, como em `docs/03-data-architecture/data-entities.md`.
- Catálogo fechado de contextos no MVP: `social` (convivência), `transaction` (negócio/troca),
  `collaboration` (trabalho conjunto), `community` (evento ou grupo).
- Interação vale só depois que **a outra parte confirma**: uma pessoa sozinha não cria a precondição
  para avaliar alguém.
- Endpoints: `POST /api/v1/interactions`, `POST /api/v1/interactions/:id/confirm`,
  `POST /api/v1/interactions/:id/decline`, `GET /api/v1/me/interactions`.
- Web: pedir interação a partir do perfil de outra pessoa e confirmar/recusar pedidos recebidos.

## Capabilities

### New Capabilities
- `interactions`: registro e confirmação de interações entre usuários.

## Impact

- Migration Prisma nova; seed passa a criar interações confirmadas entre os usuários de demonstração.
- Use cases em `application/`, controller fino em `presentation/http/v1`.
- Fora de escopo: interação deduzida automaticamente (ex.: comentar um post) — fica para decisão de
  produto posterior, para não transformar engajamento em permissão de avaliar.
