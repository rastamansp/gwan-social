## 1. Portões locais

- [ ] 1.1 `npm run check` na raiz: lint web, build web, build API, BDD API
- [ ] 1.2 Garantir que o BDD lê `DATABASE_URL` do ambiente e aplica migrations antes de rodar

## 2. Workflow

- [ ] 2.1 `.github/workflows/ci.yml` em `pull_request` e `push: main`, Node 22, cache do npm
- [ ] 2.2 Serviço `postgres:16` com healthcheck; `prisma migrate deploy` antes do BDD
- [ ] 2.3 Job de build das imagens `docker/Dockerfile` e `docker/Dockerfile.api` (`push: false`)
- [ ] 2.4 Conferir que nenhum passo usa segredo nem publica artefato

## 3. Verificação

- [ ] 3.1 Abrir um PR de prova com erro de tipo proposital e confirmar que o CI falha
- [ ] 3.2 Badge do CI no README
