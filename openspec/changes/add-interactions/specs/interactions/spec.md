## ADDED Requirements

### Requirement: Pedido de interação

Um usuário autenticado SHALL poder registrar uma interação com outro usuário informando um contexto
do catálogo (`social`, `transaction`, `collaboration`, `community`). A interação nasce `pending`. O
sistema MUST recusar interação consigo mesmo e contexto fora do catálogo.

#### Scenario: Pedido válido
- **WHEN** Ana registra uma interação `collaboration` com Bruno
- **THEN** a interação é criada com estado `pending`, Ana como origem e Bruno como destino

#### Scenario: Auto-interação
- **WHEN** Ana registra uma interação com ela mesma
- **THEN** a API responde 400 e nada é gravado

### Requirement: Só a outra parte confirma

Somente o destinatário SHALL confirmar ou recusar uma interação `pending`. Uma interação só conta como
precondição de avaliação depois de `confirmed`.

#### Scenario: Confirmação pelo destinatário
- **WHEN** Bruno confirma a interação pedida por Ana
- **THEN** o estado passa a `confirmed` e a data de confirmação é registrada

#### Scenario: Quem pediu tenta confirmar
- **WHEN** Ana tenta confirmar a interação que ela mesma pediu
- **THEN** a API responde 403 e o estado continua `pending`

#### Scenario: Transição a partir de estado final
- **WHEN** alguém tenta confirmar uma interação `declined`
- **THEN** a API responde 409 e o estado não muda
