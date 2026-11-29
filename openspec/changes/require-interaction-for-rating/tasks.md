## 1. Dados

- [ ] 1.1 Migration: `superseded_by_id` em `ratings`, flag de legado nas linhas com `interaction_id` nulo
- [ ] 1.2 Unicidade de avaliação vigente por `(interaction_id, reviewer_id)` (índice parcial em `superseded_by_id IS NULL`)

## 2. API

- [ ] 2.1 Use case `RateInteraction`: interação `confirmed`, avaliador é parte dela, nota inteira 1..5, contexto herdado
- [ ] 2.2 Reavaliação cria nova linha e marca a anterior como substituída, na mesma transação
- [ ] 2.3 `POST /posts/:id/ratings` passa a registrar reação ao post, sem efeito em reputação
- [ ] 2.4 `SocialScoreService` ignora avaliações legadas e substituídas (até ser trocado pela `add-reputation-pipeline`)
- [ ] 2.5 Cenários BDD: sem interação → 403; interação `pending` → 403; terceiro → 403; reavaliação preserva a anterior

## 3. Web

- [ ] 3.1 Avaliar pela interação confirmada (perfil e lista de interações)
- [ ] 3.2 Estrela do post apresentada como reação, sem texto de "reputação"
