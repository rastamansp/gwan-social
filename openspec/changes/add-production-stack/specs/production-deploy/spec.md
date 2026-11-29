## ADDED Requirements

### Requirement: Stack única no padrão GWAN

A aplicação SHALL ser publicada por um único `docker-compose.prod.yml` com web, API e worker na rede
externa `gwan-network`, com healthcheck, logging `json-file` limitado, limite de memória e
`restart: unless-stopped` em todos os serviços. O compose MUST NOT conter segredo nem valor de
produção.

#### Scenario: Stack sobe no host do ecossistema
- **WHEN** a stack é criada no Portainer com as variáveis preenchidas
- **THEN** os três containers ficam `healthy` e os dois domínios respondem por HTTPS

### Requirement: Migrations e corrida de boot

A API SHALL aplicar as migrations pendentes ao iniciar e MUST aguardar o PostgreSQL ficar disponível,
com novas tentativas, em vez de encerrar na primeira falha de conexão.

#### Scenario: Host reinicia e a API sobe antes do banco
- **WHEN** a API inicia enquanto o PostgreSQL ainda não aceita conexão
- **THEN** a API tenta de novo até conectar, aplica as migrations e passa a responder `/api/v1/health`
