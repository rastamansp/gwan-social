## ADDED Requirements

### Requirement: Portões automáticos em todo PR

Todo pull request para `main` SHALL executar lint e build da web, build da API, testes BDD da API
contra PostgreSQL real e build das duas imagens Docker. Um PR com qualquer portão falhando MUST
aparecer como falho no GitHub.

#### Scenario: Erro de tipo barrado antes do merge
- **WHEN** um PR introduz um erro de TypeScript em `apps/web`
- **THEN** o job de build da web falha e o PR fica vermelho

#### Scenario: Regressão de contrato da API
- **WHEN** um PR quebra o cenário BDD de login
- **THEN** o job de BDD falha mostrando o cenário quebrado

### Requirement: CI não publica

O CI MUST NOT publicar imagem em registro, fazer deploy nem exigir segredo de produção.

#### Scenario: Workflow sem segredo
- **WHEN** o workflow roda num fork sem nenhum secret configurado
- **THEN** todos os portões executam normalmente
