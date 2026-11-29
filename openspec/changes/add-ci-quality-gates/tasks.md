## 1. Portões locais

- [x] 1.1 `npm run check` na raiz: lint web, build web, build API, BDD API
- [x] 1.2 Garantir que o BDD lê `DATABASE_URL` do ambiente e aplica migrations antes de rodar

## 2. Workflow

- [x] 2.1 `.github/workflows/ci.yml` em `pull_request` e `push: main`, Node 22, cache do npm
- [x] 2.2 Serviço `postgres:16` com healthcheck; `prisma migrate deploy` antes do BDD
- [x] 2.3 Job de build das imagens `docker/Dockerfile` e `docker/Dockerfile.api` (`push: false`)
- [x] 2.4 Conferir que nenhum passo usa segredo nem publica artefato

## 3. Verificação

- [x] 3.1 Abrir um PR de prova com erro de tipo proposital e confirmar que o CI falha
- [x] 3.2 Badge do CI no README
