# add-dev-bootstrap — Subir o ambiente de desenvolvimento inteiro com um comando

## Why

Hoje subir o projeto numa máquina nova exige um PostgreSQL que o repositório não fornece, cópia
manual de dois `.env` e dois terminais. As portas padrão (API 4000, Vite 5173) colidem com outros
apps do ecossistema GWAN rodando na mesma máquina. É o épico E1 / história H1 do backlog.

## What Changes

- `docker-compose.infra.yml` de desenvolvimento com PostgreSQL (porta 5443) e Redis (porta 6390), com
  volumes nomeados e healthcheck por TCP.
- `make.ps1` (Windows) com os alvos `setup`, `install`, `infra`, `migrate`, `seed`, `dev`, `down` e
  `health`. O `setup` só copia os `.env.example`; não inventa segredo.
- Portas do slot 10: API em **3010**, Vite em **5183**, refletidas em `.env.example`, `vite.config`
  (proxy), `CORS_ORIGINS` padrão e README.
- `npm run dev` na raiz subindo API e web juntas.

## Capabilities

### New Capabilities
- `dev-environment`: bootstrap reproduzível do ambiente local.

## Impact

- Arquivos: `make.ps1`, `docker-compose.infra.yml`, `package.json` (raiz), `apps/api/.env.example`,
  `apps/web/.env.example`, `apps/web/vite.config.ts`, `README.md`.
- Quem já roda na 4000/5173 precisa atualizar o próprio `.env`.
