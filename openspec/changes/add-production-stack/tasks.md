## 1. Decisões

- [ ] 1.1 Confirmar domínios `social.gwan.cloud` e `social-api.gwan.cloud`

## 2. Imagem

- [ ] 2.1 Entrypoint da API: retry de conexão ao banco, `prisma migrate deploy`, depois `node dist/main.js`
- [ ] 2.2 Comando `worker` na mesma imagem
- [ ] 2.3 Conferir que dependências de runtime estão declaradas (subir a imagem e chamar `/api/v1/health`, não só `npm run build`)

## 3. Compose

- [ ] 3.1 `docker-compose.prod.yml` com web, api e worker na `gwan-network`
- [ ] 3.2 Labels Traefik dos dois domínios, por variável
- [ ] 3.3 Healthchecks (≥ 30 s), logging 10m×3, limites de memória, `unless-stopped`
- [ ] 3.4 `.env.prod.example` só com placeholders; bucket padrão `gwan-social`
- [ ] 3.5 Remover `docker-compose-production.yml`

## 4. Verificação local

- [ ] 4.1 Subir a stack inteira localmente numa rede chamada `gwan-network` com Postgres limpo e ver as migrations aplicadas
- [ ] 4.2 Derrubar o Postgres e subir de novo: a API espera e se recupera sem intervenção

## 5. Publicação (gwan-infra / Portainer)

- [ ] 5.1 Registros DNS
- [ ] 5.2 Banco `gwan_social` e bucket `gwan-social` (leitura pública só do prefixo de imagens)
- [ ] 5.3 Stack no Portainer e conferência de `/api/v1/health` pelo domínio público
- [ ] 5.4 Atualizar `apps/gwan-social/README.md` no gwan-infra com o estado verificado e a data
