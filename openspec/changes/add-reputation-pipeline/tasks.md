## 1. Decisão

- [ ] 1.1 ADR em `docs/adr/`: outbox no PostgreSQL + worker Node; Python adiado (design.md D1)

## 2. Dados

- [ ] 2.1 Migration: `reputation_snapshots` (PK `user_id` + `context_type`), `reputation_history`, `reputation_outbox`
- [ ] 2.2 Trigger ou permissão impedindo UPDATE/DELETE em `reputation_history`
- [ ] 2.3 Índice parcial em `reputation_outbox` para eventos não processados

## 3. Produção de eventos

- [ ] 3.1 `RateInteraction` grava o evento no outbox na mesma transação da avaliação (`schema_version = 1`)

## 4. Worker

- [ ] 4.1 Entrypoint `worker` na API (mesma imagem), reivindicando com `FOR UPDATE SKIP LOCKED`
- [ ] 4.2 Cálculo v1 (design.md D2) como função pura testada
- [ ] 4.3 Grava snapshot e, se o valor mudou, linha de histórico com `model_version`
- [ ] 4.4 `npm run reputation:rebuild` recalculando todos os contextos

## 5. Verificação

- [ ] 5.1 Teste da função pura: mínimo de 3, peso por recência, substituídas e legadas fora
- [ ] 5.2 BDD: avaliar → worker processa → snapshot atualizado com `computed_at`
- [ ] 5.3 Processar o mesmo evento duas vezes não duplica histórico
- [ ] 5.4 Avaliação gravada com o worker parado é processada quando ele volta
