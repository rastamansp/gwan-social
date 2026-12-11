## ADDED Requirements

### Requirement: Documentação publicada a cada mudança

A documentação em `docs/` SHALL ser publicada como site MkDocs no GitHub Pages a cada push em `main`
que altere `docs/` ou `mkdocs.yml`. O build MUST rodar em modo estrito, falhando com link quebrado.

#### Scenario: Link quebrado num PR
- **WHEN** um PR adiciona em `docs/` um link para arquivo inexistente
- **THEN** o job de docs falha e o site publicado não muda

#### Scenario: Mudança de documentação aprovada
- **WHEN** um PR que altera `docs/` é mesclado em `main`
- **THEN** o site no GitHub Pages passa a mostrar o conteúdo novo
