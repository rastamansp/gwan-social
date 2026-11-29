## 1. Site

- [x] 1.1 `mkdocs.yml` e `requirements-docs.txt` (scaffolder do gwan-infra ou à mão)
- [x] 1.2 Navegação cobrindo `docs/00-governance` a `docs/08-linkedin` e `docs/adr`
- [x] 1.3 `mkdocs build --strict` local (via container) limpo, corrigindo links quebrados

## 2. Publicação

- [x] 2.1 `.github/workflows/docs.yml`: build em PR, deploy em push para `main` tocando `docs/**` ou `mkdocs.yml`
- [x] 2.2 Ativar Pages com source GitHub Actions
- [ ] 2.3 Link do site no README e registrar a URL no `repos.yml` do gwan-infra — link no README feito; registro no `repos.yml` fica com o coordenador
