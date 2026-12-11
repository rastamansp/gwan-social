## ADDED Requirements

### Requirement: Reputação atual por contexto

A API SHALL devolver a reputação de um usuário como lista por contexto, cada item com `score` (ou
nulo), `rating_count`, `computed_at` e `model_version`. A API MUST NOT devolver média agregada entre
contextos.

#### Scenario: Usuário com dois contextos
- **WHEN** a web pede a reputação de Bruno, que tem snapshots em `collaboration` e `transaction`
- **THEN** a resposta tem dois itens, cada um com seu `computed_at`, e nenhum campo de nota geral

#### Scenario: Nota ainda indisponível
- **WHEN** Carla tem snapshot com `score` nulo em `social`
- **THEN** o item vem com `score: null` e a web mostra "sem reputação ainda"

### Requirement: Histórico consultável

A API SHALL devolver o histórico de reputação de um usuário por contexto, em ordem cronológica e
paginado por cursor.

#### Scenario: Evolução da nota
- **WHEN** a pessoa abre o histórico de `collaboration`
- **THEN** vê cada valor com a data e a versão da fórmula que o gerou

### Requirement: Ranking só dentro de um contexto

O ranking SHALL ser sempre de um único contexto e incluir apenas usuários com `score` não nulo. O
cliente MUST NOT calcular nem reordenar reputação.

#### Scenario: Ranking sem contexto
- **WHEN** alguém pede `/rankings` sem `context`
- **THEN** a API responde 400
