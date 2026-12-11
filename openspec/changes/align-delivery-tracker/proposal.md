# align-delivery-tracker — Rastreador de entregas dizendo a verdade sobre o código

## Why

`docs/06-delivery/project-tasks.md` e `PROJECT_TASKS.md` ainda marcam como pendentes coisas que já
estão no código (registro, login, perfil, migrations, integração da web com `/api/v1`) e dizem que a
web usa mock. Quem chega pelo rastreador planeja trabalho que já existe. A partir desta change o
acompanhamento passa a ser o board do GitHub + OpenSpec, e o rastreador vira índice.

## What Changes

- Marcar como concluído, com data e evidência (arquivo ou rota), o que o código já entrega.
- Reescrever o "Estado atual" de `backlog.md` e `mvp-roadmap.md`.
- Apontar `PROJECT_TASKS.md` para o board "Gwan Social Board" e para `openspec/changes/`, mantendo os
  épicos E1–E8 como mapa.
- Remover a frase "Testes automatizados (requer ADR)": os testes BDD já existem.

## Capabilities

### New Capabilities
- `delivery-tracking`: como o progresso do projeto é registrado.

## Impact

- Só documentação: `PROJECT_TASKS.md`, `docs/06-delivery/*.md`, `docs/00-governance/traceability-matrix.md`.
