# add-docs-site — Documentação navegável no GitHub Pages

## Why

O repositório tem uma documentação extensa em `docs/` (visão, capacidades, dados, aplicação,
tecnologia, entrega, padrões), mas ela só é lida navegando arquivo por arquivo no GitHub. O padrão
do ecossistema GWAN publica a documentação de cada repo como site MkDocs Material. Como o repositório
é público, o Pages funciona sem custo.

## What Changes

- `mkdocs.yml` + `requirements-docs.txt` (`mkdocs-material>=9.5,<10`) com navegação gerada a partir
  de `docs/`.
- Workflow `docs.yml` que builda com `--strict` em PR e publica no Pages em push para `main`.
- Link do site no README.

## Capabilities

### New Capabilities
- `docs-site`: publicação da documentação como site estático.

## Impact

- Ativar `Settings → Pages → Source = GitHub Actions`.
- Links quebrados em `docs/` passam a falhar o build (efeito desejado).
