# add-reputation-read-api — Ver a própria reputação por contexto e como ela mudou

## Why

Depois que a reputação passa a ser calculada fora da requisição (`add-reputation-pipeline`), ninguém
consegue vê-la: não há rota de leitura, e a web ainda deriva "Pessoas" e "Ranking" dos autores do
feed, exibindo a média antiga. UC-REP-02 e UC-REP-03 (épico E5, história H7) pedem a reputação atual
com `computed_at` e o histórico. O critério da M5 diz que o cliente não calcula score.

## What Changes

- `GET /api/v1/users/:id/reputation`: um item por contexto com `score` (ou nulo), `rating_count`,
  `computed_at` e `model_version`.
- `GET /api/v1/users/:id/reputation/history?context=…`: série do histórico, paginada por cursor.
- `GET /api/v1/rankings?context=…`: ranking **de um contexto**, só com quem tem nota (≥ mínimo);
  sem ranking global.
- Feed, post e perfil passam a ler snapshot em vez de calcular média.
- Web: sidebar de reputação por contexto, aviso "sem reputação ainda" para nota nula, gráfico simples
  do histórico, aba Ranking com seletor de contexto; remover cálculo de reputação do cliente.

## Capabilities

### New Capabilities
- `reputation-read`: consulta de reputação atual, histórico e ranking por contexto.

## Impact

- API: use cases e controller novos; `SocialScoreService` removido.
- Web: `lib/ranking-modes.ts`, `mapApiUserToProfile.ts`, componentes de perfil e Leaderboard.
- Depende de `add-reputation-pipeline`.
