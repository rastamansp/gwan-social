# add-ci-quality-gates — Todo PR passa por build, lint e testes antes de entrar

## Why

O repositório não tem nenhum workflow de CI. Os dois últimos commits de `main` corrigem erros de
`tsc` que só apareceram no build Docker — ou seja, o defeito chegou ao branch principal e foi
descoberto depois. Os testes BDD da API existem (`auth`, `errors`, `feed`, `health`), mas só rodam se
alguém lembrar de rodá-los.

## What Changes

- Workflow do GitHub Actions em `pull_request` e `push` para `main` com quatro portões: build da web
  (`tsc -b && vite build`), lint da web, build da API e BDD da API contra PostgreSQL de serviço com
  `prisma migrate deploy`.
- Build das duas imagens Docker (`docker/Dockerfile`, `docker/Dockerfile.api`) sem publicar, para
  pegar o erro que hoje só aparece no build da imagem.
- Script `npm run check` na raiz executando os mesmos portões localmente.
- O CI **nunca publica** imagem nem faz deploy (deploy é Portainer).

## Capabilities

### New Capabilities
- `quality-gates`: portões automáticos de qualidade em todo PR.

## Impact

- Arquivos: `.github/workflows/ci.yml`, `package.json` (raiz), `apps/api/test/bdd/*` se precisar ler
  `DATABASE_URL` do ambiente do CI.
- Repositório público: Actions sem custo; nenhum segredo é necessário para os portões.
