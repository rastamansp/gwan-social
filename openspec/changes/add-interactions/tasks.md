## 1. Dados

- [x] 1.1 Modelo `Interaction` + enum de contexto + enum de estado; migration
- [x] 1.2 Restrição de banco impedindo `from_user_id = to_user_id`
- [x] 1.3 Seed com interações confirmadas entre usuários de demonstração

## 2. API

- [x] 2.1 Use case `RequestInteraction` (sem auto-interação, contexto do catálogo)
- [x] 2.2 Use cases `ConfirmInteraction` e `DeclineInteraction` (só a outra parte; só a partir de `pending`)
- [x] 2.3 Use case `ListMyInteractions` com filtro por estado e contexto
- [x] 2.4 Controller `interactions` + DTOs Swagger
- [x] 2.5 Cenários BDD: pedir, confirmar, recusar, auto-interação recusada, confirmar interação de outra pessoa recusado

## 3. Web

- [ ] 3.1 Botão "registrar interação" no perfil público com escolha de contexto
- [ ] 3.2 Lista de pedidos recebidos com confirmar/recusar
