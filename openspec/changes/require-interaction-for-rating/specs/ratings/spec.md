## ADDED Requirements

### Requirement: Avaliação exige interação confirmada

O sistema SHALL aceitar avaliação de uma pessoa somente quando existir uma interação `confirmed` entre
avaliador e avaliado, e a avaliação MUST herdar o contexto dessa interação. A nota MUST ser inteiro de
1 a 5.

#### Scenario: Avaliação válida
- **WHEN** Ana avalia Bruno com nota 5 pela interação `collaboration` confirmada entre os dois
- **THEN** a avaliação é gravada com contexto `collaboration` e ligada à interação

#### Scenario: Sem interação
- **WHEN** Ana tenta avaliar Carla, com quem não tem interação
- **THEN** a API responde 403 e nada é gravado

#### Scenario: Interação ainda pendente
- **WHEN** Ana tenta avaliar pela interação que Bruno ainda não confirmou
- **THEN** a API responde 403

#### Scenario: Terceiro usando a interação de outros
- **WHEN** Carla tenta avaliar Bruno pela interação entre Ana e Bruno
- **THEN** a API responde 403

### Requirement: Reavaliar não apaga a anterior

Reavaliar a mesma interação SHALL criar uma nova avaliação vigente e manter a anterior marcada como
substituída. O sistema MUST NOT alterar valor nem data de uma avaliação já gravada.

#### Scenario: Mudança de nota
- **WHEN** Ana muda a nota de Bruno de 3 para 5 na mesma interação
- **THEN** existem duas linhas, a de 3 marcada como substituída pela de 5, ambas com a data original

### Requirement: Estrela de post não é reputação

A avaliação de um post SHALL ser registrada como reação ao conteúdo e MUST NOT entrar no cálculo de
reputação do autor.

#### Scenario: Estrela em post de desconhecido
- **WHEN** Carla dá 1 estrela num post de Bruno sem ter interação com ele
- **THEN** a reação é gravada e a reputação de Bruno não muda
