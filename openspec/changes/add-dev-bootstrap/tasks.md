## 1. Infra local

- [x] 1.1 Criar `docker-compose.infra.yml` com `postgres:16` (5443→5432, banco `gwan_social_dev`) e `redis:7-alpine` (6390→6379), volumes nomeados e healthcheck TCP
- [x] 1.2 Atualizar `apps/api/.env.example` com `DATABASE_URL` apontando para `localhost:5443` e `PORT=3010`

## 2. Portas do slot

- [x] 2.1 Vite em `5183` com proxy de `/api` para `http://localhost:3010`
- [x] 2.2 `CORS_ORIGINS` padrão da API incluindo `http://localhost:5183`
- [x] 2.3 `apps/web/.env.example` com `VITE_API_URL=http://localhost:3010/api/v1`

## 3. Bootstrap

- [x] 3.1 `make.ps1` com `setup` (copia `.env.example` sem sobrescrever), `install`, `infra`, `migrate`, `seed`, `dev`, `down`, `health`
- [x] 3.2 Script `dev` na raiz subindo API e web em paralelo
- [x] 3.3 `health` conferindo Postgres, Redis, `GET /api/v1/health` e a web

## 4. Documentação e verificação

- [x] 4.1 README: seção "Instalação" com a sequência `setup → install → infra → migrate → seed → dev`
- [x] 4.2 Verificar num clone limpo que a sequência sobe tudo e o login `demo` funciona
