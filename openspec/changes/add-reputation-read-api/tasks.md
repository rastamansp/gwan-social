## 1. API

- [ ] 1.1 `GET /users/:id/reputation` (snapshots por contexto)
- [ ] 1.2 `GET /users/:id/reputation/history` com filtro de contexto e cursor
- [ ] 1.3 `GET /rankings?context=` só com score não nulo, ordenado, paginado
- [ ] 1.4 Feed, post e perfil leem snapshot; remover `SocialScoreService`
- [ ] 1.5 Cenários BDD para as três rotas, incluindo nota nula e contexto inválido

## 2. Web

- [ ] 2.1 Sidebar de reputação por contexto com `computed_at` e "sem reputação ainda"
- [ ] 2.2 Gráfico do histórico por contexto
- [ ] 2.3 Aba Ranking consumindo `/rankings` com seletor de contexto
- [ ] 2.4 Remover qualquer média/ordenação de reputação feita no cliente
