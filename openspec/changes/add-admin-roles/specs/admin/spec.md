## ADDED Requirements

### Requirement: Rotas administrativas restritas

As rotas `/api/v1/admin/*` SHALL ser acessíveis apenas a usuários com papel `admin`. A promoção a
admin MUST NOT ser possível por nenhuma rota HTTP.

#### Scenario: Usuário comum
- **WHEN** um usuário com papel `user` chama `GET /api/v1/admin/users`
- **THEN** a API responde 403

#### Scenario: Tentativa de se promover
- **WHEN** um usuário envia `role: "admin"` em `PATCH /api/v1/me`
- **THEN** o campo é ignorado e o papel continua `user`

### Requirement: Toda ação administrativa é auditada

Cada ação administrativa SHALL gravar quem a executou, a ação, o alvo e o instante, na mesma transação
da ação. Registros de auditoria MUST NOT ser alterados nem apagados.

#### Scenario: Suspensão de conta
- **WHEN** um admin suspende a conta de Carla
- **THEN** Carla não consegue mais fazer login e existe uma linha de auditoria com o admin, a ação e o alvo
