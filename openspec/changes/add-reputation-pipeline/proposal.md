# add-reputation-pipeline — Reputação por contexto, recalculada fora da requisição e com histórico

## Why

A reputação hoje é calculada a cada leitura pelo `SocialScoreService`: média de **todas** as
avaliações recebidas, sem contexto, e **4.0** para quem nunca foi avaliado — uma pessoa nova aparece
com nota boa que ninguém deu. Não existe histórico, então não dá para responder "como a nota mudou".
O produto promete reputação por contexto, auditável e recalculável (UC-REP-01, épico E4, história H6).

## What Changes

- Tabelas `reputation_snapshots` (valor vigente por usuário **e contexto**, com `computed_at`,
  `rating_count` e `model_version`) e `reputation_history` (append-only, uma linha por recálculo).
- Ao gravar uma avaliação, a API grava na **mesma transação** um evento na tabela outbox
  (`schema_version`, `event_type`, `user_id`, `context_type`). Um processo worker consome o outbox,
  recalcula o contexto afetado e grava snapshot + histórico.
- Fórmula v1 explícita e versionada (`model_version = 1`): média ponderada por recência com mínimo de
  avaliações para exibir nota; abaixo do mínimo, o estado é "sem reputação ainda" — **nunca** um
  default numérico.
- Recálculo idempotente: reprocessar o mesmo evento não muda o resultado.
- Comando de recálculo total (`npm run reputation:rebuild`) para mudança de fórmula.

## Capabilities

### New Capabilities
- `reputation`: cálculo assíncrono, versionado e histórico da reputação por contexto.

## Impact

- Novo processo worker (mesma imagem da API, outro comando) e dependência de Redis só como
  sinal de "há trabalho" — o estado da fila vive no PostgreSQL (ver `design.md`).
- `SocialScoreService` deixa de calcular; passa a ler snapshot (troca completa na
  `add-reputation-read-api`).
- Depende de `require-interaction-for-rating` (só avaliações com interação entram no cálculo).
