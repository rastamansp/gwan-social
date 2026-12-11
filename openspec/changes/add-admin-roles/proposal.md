# add-admin-roles — Papel de administrador e painel mínimo de operação

## Why

Não existe papel de usuário: todos são iguais, e qualquer correção (bloquear conta abusiva, remover
post, reprocessar reputação) exige mexer direto no banco. O backlog prevê o painel mínimo (UC-ADM-01,
épico E8, história H10, prioridade P1) e diz que ele depende de "modelo de papéis/admin na API". É
também o gancho para moderação (E7, pós-MVP).

## What Changes

- Campo `role` em `users` (`user` | `admin`), incluído no JWT; guard `@Roles('admin')` na API.
- Promoção a admin só por comando (`npm run admin:grant -- <username>`), nunca por rota pública.
- Rotas `/api/v1/admin/*`: listar e buscar usuários, suspender/reativar conta, remover post,
  disparar `reputation:rebuild` de um usuário.
- Toda ação administrativa gravada em `admin_audit_log` (append-only): quem, o quê, alvo, quando.
- Web: área `/admin` visível só para admin, com essas quatro ações.

## Capabilities

### New Capabilities
- `admin`: papéis de usuário, ações administrativas e trilha de auditoria.

## Impact

- Migration (`role`, `suspended_at`, `admin_audit_log`); login recusa conta suspensa.
- Depende de `add-reputation-pipeline` para a ação de recálculo; o resto independe.
- Fora de escopo: fila de moderação e apelação (UC-MOD-01).
