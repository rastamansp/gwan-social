## 1. Papéis

- [ ] 1.1 Migration: `role` (default `user`), `suspended_at`, tabela `admin_audit_log` append-only
- [ ] 1.2 `role` no payload do JWT; guard `Roles`
- [ ] 1.3 Comando `admin:grant` / `admin:revoke`
- [ ] 1.4 Login e refresh recusam conta suspensa

## 2. Ações

- [ ] 2.1 `GET /admin/users` com busca e paginação
- [ ] 2.2 Suspender e reativar conta
- [ ] 2.3 Remover post
- [ ] 2.4 Recalcular reputação de um usuário
- [ ] 2.5 Cada ação grava auditoria na mesma transação
- [ ] 2.6 BDD: usuário comum recebe 403 em todas as rotas `/admin`

## 3. Web

- [ ] 3.1 Rota `/admin` protegida por papel, com as ações acima
