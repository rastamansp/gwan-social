## ADDED Requirements

### Requirement: Bootstrap por um ponto de entrada

O repositório SHALL oferecer um `make.ps1` cujos alvos `setup`, `install`, `infra`, `migrate`, `seed`
e `dev` levem um clone limpo a API e web rodando, sem passo manual além de preencher segredos
opcionais. O alvo `setup` MUST NOT sobrescrever um `.env` existente nem gerar segredo.

#### Scenario: Clone limpo até o login
- **WHEN** a pessoa roda `setup`, `install`, `infra`, `migrate`, `seed` e `dev` num clone novo
- **THEN** a web abre em `http://localhost:5183` e o login `demo` / `demo123` funciona contra a API local

#### Scenario: Setup não destrói configuração
- **WHEN** `setup` roda com `apps/api/.env` já existente
- **THEN** o arquivo permanece intacto e o comando avisa que ele já existe

### Requirement: Portas do slot 10

O ambiente de desenvolvimento SHALL usar API em 3010, Vite em 5183, PostgreSQL em 5443 e Redis em
6390, para coexistir com os demais apps do ecossistema na mesma máquina.

#### Scenario: Convivência com outro app em 5173
- **WHEN** outro projeto já ocupa as portas 4000 e 5173
- **THEN** `make.ps1 dev` sobe o gwan-social sem conflito de porta
