## Context

`docs/04-application-architecture/integration-patterns.md` prevê API produzindo jobs em BullMQ e um
`worker-python` consumindo, e deixa em aberto como o Python leria o formato do BullMQ (consumidor
compatível ou bridge). O cálculo v1 é uma média ponderada — não há carga que justifique um segundo
runtime agora.

## Goals / Non-Goals

**Goals:** avaliação gravada nunca fica sem recálculo; recálculo idempotente; fórmula versionada;
histórico append-only.

**Non-Goals:** antifraude, ranking global, ML, worker Python.

## Decisions

### D1 — Outbox no PostgreSQL, worker em Node

O evento é gravado na tabela `reputation_outbox` **na mesma transação** da avaliação. O worker
(processo Node da mesma imagem da API, comando separado) reivindica eventos com
`SELECT … FOR UPDATE SKIP LOCKED`, recalcula e marca o evento como processado.

- **Por que não BullMQ como fonte da verdade:** se o Redis cair ou despejar a chave entre o commit da
  avaliação e o enqueue, o recálculo se perde em silêncio. O Redis compartilhado do ecossistema é
  cache com política de despejo — outro app GWAN já pagou por isso e adotou a regra "estado de fila
  vive no PostgreSQL".
- **Por que não Python agora:** o cálculo v1 cabe em SQL + TypeScript; um segundo runtime traria
  imagem, contrato e deploy a mais sem ganho. O `schema_version` no evento mantém a porta aberta.
- Redis entra, se entrar, só como despertador (pub/sub "tem evento novo"); sem ele o worker faz
  polling curto e o resultado é o mesmo.

Registrar como ADR em `docs/adr/` antes de implementar.

### D2 — Fórmula v1

`score = Σ(nota × peso) / Σ(peso)`, com `peso = 0.5 ^ (idade_dias / 180)`, sobre avaliações vigentes
(não substituídas, não legadas) do contexto. Exibe nota só com **≥ 3 avaliações** no contexto; abaixo
disso o snapshot existe com `score = null` e `rating_count` real.

### D3 — Idempotência

Recalcular é sempre "recompute from source" do contexto inteiro, nunca incremento. Processar o mesmo
evento duas vezes produz o mesmo snapshot; o histórico só ganha linha quando o valor muda.

## Risks / Trade-offs

- Polling do worker custa uma query periódica → intervalo de 2–5 s e índice parcial em eventos não
  processados.
- Mudar a fórmula exige `rebuild` total → aceitável no volume atual; `model_version` diz qual fórmula
  gerou cada linha do histórico.
