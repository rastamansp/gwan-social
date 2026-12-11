## ADDED Requirements

### Requirement: Recálculo garantido por avaliação

Toda avaliação gravada SHALL gerar, na mesma transação, um evento de recálculo para o par
(avaliado, contexto). O sistema MUST processar o evento mesmo que o worker esteja parado no momento da
gravação.

#### Scenario: Avaliação com worker no ar
- **WHEN** Bruno recebe uma avaliação no contexto `collaboration`
- **THEN** o snapshot de Bruno em `collaboration` é recalculado e ganha novo `computed_at`

#### Scenario: Worker parado
- **WHEN** uma avaliação é gravada com o worker parado e o worker sobe depois
- **THEN** o evento pendente é processado e o snapshot fica atualizado

### Requirement: Reputação por contexto, sem default inventado

A reputação SHALL ser calculada separadamente por contexto, a partir apenas de avaliações vigentes
ligadas a interação. Com menos de 3 avaliações no contexto, o snapshot MUST ter valor nulo — nunca um
número padrão.

#### Scenario: Pessoa nova
- **WHEN** Carla tem 1 avaliação em `social`
- **THEN** o snapshot de Carla em `social` tem `score` nulo e `rating_count = 1`

#### Scenario: Contextos independentes
- **WHEN** Bruno tem média alta em `collaboration` e baixa em `transaction`
- **THEN** existem dois snapshots com valores distintos e nenhum valor agregado entre eles

### Requirement: Histórico append-only e versionado

Cada mudança de valor de reputação SHALL gerar uma linha de histórico com o valor, a data e a
`model_version` da fórmula. Linhas de histórico MUST NOT ser alteradas nem apagadas.

#### Scenario: Reprocessamento sem mudança
- **WHEN** o mesmo evento é processado duas vezes
- **THEN** o histórico ganha no máximo uma linha
