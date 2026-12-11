# add-production-stack — Publicar web, API e worker numa stack do Portainer no padrão GWAN

## Why

O `docker-compose-production.yml` atual publica só a SPA e usa a rede `gwan`, que não existe no
servidor do ecossistema (a rede é `gwan-network`) — subir como está não funciona. A API não tem
compose de produção, a imagem não aplica migrations, não há healthcheck da API, nem logging e limites
de recurso. O domínio padrão do repo (`social.gwan.com.br`) também foge da convenção `*.gwan.cloud`.

## What Changes

- Stack **única** `docker-compose.prod.yml` com três serviços: `gwan-social-web` (nginx),
  `gwan-social-api` e `gwan-social-worker` (mesma imagem da API, comando `worker`).
- Rede externa `gwan-network`; labels Traefik com `traefik.docker.network=gwan-network`;
  domínios `social.gwan.cloud` (web) e `social-api.gwan.cloud` (API), por variável.
- API aplica `prisma migrate deploy` no start, com **retry** até o PostgreSQL responder — composes
  sem isso morreram numa corrida de boot quando o host reiniciou.
- Healthcheck da API em `/api/v1/health` (intervalo ≥ 30 s, sem subir runtime novo); logging
  `json-file` 10 MB × 3; limites web 512 MB, API 1 GB, worker 512 MB; `restart: unless-stopped`.
- Bucket MinIO padrão `gwan-social` (o default atual `gwan_social` é **inválido** em S3).
- `.env.example` de produção sem nenhum valor real; o deploy é feito pelo Portainer.
- Remover o `docker-compose-production.yml` antigo.

## Capabilities

### New Capabilities
- `production-deploy`: como a aplicação é empacotada e publicada.

## Impact

- Pré-requisitos fora do repo (no `gwan-infra`): registros DNS, banco `gwan_social` no PostgreSQL
  compartilhado, bucket no MinIO, stack no Portainer.
- `docker/Dockerfile.api` ganha entrypoint com migrate + retry e o comando do worker.
- Depende de `add-ci-quality-gates` (imagens construídas no CI) e convém vir depois de
  `add-reputation-pipeline` para já nascer com o worker.
