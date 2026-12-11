## ADDED Requirements

### Requirement: Item concluído traz evidência

Todo item marcado como concluído no rastreador de entregas SHALL citar a data e a evidência (rota,
arquivo ou teste) que o comprova. Item sem evidência MUST permanecer pendente.

#### Scenario: UC entregue
- **WHEN** UC-AUTH-02 é marcado como concluído
- **THEN** a linha cita `POST /api/v1/auth/login`, o cenário BDD `auth.feature` e a data da conferência

### Requirement: Fonte única do trabalho em andamento

O trabalho em andamento SHALL ser rastreado por changes do OpenSpec, cada uma com uma issue de mesmo id
no board "Gwan Social Board". O rastreador em `docs/06-delivery/` MUST apontar para eles em vez de
manter uma lista paralela de tarefas.

#### Scenario: Pessoa nova procura o que fazer
- **WHEN** alguém abre `PROJECT_TASKS.md`
- **THEN** encontra o link do board e de `openspec/changes/`, e não uma lista que diverge deles
