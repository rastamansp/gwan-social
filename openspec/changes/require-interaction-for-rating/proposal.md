# require-interaction-for-rating — Avaliar alguém só depois de ter interagido com essa pessoa

## Why

Hoje qualquer usuário avalia qualquer outro: `RatePostUseCase` grava a nota do post como nota do
autor, com `context_type = 'social'` fixo e `interaction_id = null`. Isso é exatamente o modelo que o
produto se propõe a não ser — reputação vira opinião de desconhecidos. Além disso, reavaliar
**sobrescreve** a avaliação anterior e a data dela, apagando a trilha. É o UC-RAT-01/02 (épico E3,
história H5) e depende de `add-interactions`.

## What Changes

- **BREAKING**: avaliar uma pessoa exige uma interação `confirmed` entre avaliador e avaliado; o
  contexto da avaliação passa a ser o contexto da interação.
- Nova rota `POST /api/v1/interactions/:id/rating` (nota 1..5 + comentário opcional). Uma avaliação
  por pessoa por interação.
- Reavaliar a mesma interação cria **nova versão** e mantém a anterior (marcada como substituída), em
  vez de sobrescrever.
- A estrela do post deixa de contar como reputação do autor: vira reação ao post (sem efeito em
  reputação). Dados antigos com `interaction_id = null` são preservados e marcados como legado,
  fora do cálculo de reputação.
- Web: avaliar a partir da interação confirmada; post mostra a estrela como reação.

## Capabilities

### New Capabilities
- `ratings`: avaliação de pessoas condicionada a interação.

## Impact

- Migration: `interaction_id` obrigatório para avaliações novas de pessoa, coluna de substituição,
  marcação de legado nas linhas existentes.
- `RatePostUseCase`, `SocialScoreService`, mappers de post e perfil; testes BDD novos.
- Usuários de demonstração continuam podendo avaliar entre si porque o seed cria interações.
