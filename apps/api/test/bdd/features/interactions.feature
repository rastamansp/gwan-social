# language: pt
Funcionalidade: Interações entre utilizadores
  Como utilizador autenticado
  Quero registar que interagi com outra pessoa, e em que contexto
  Para que só a outra parte confirme e a interação passe a valer (UC-INT-01)

  Contexto:
    Dado que existem os utilizadores "Ana", "Bruno" e "Carla"

  Cenário: Pedido válido
    Quando "Ana" registra uma interação "collaboration" com "Bruno"
    Então o código de estado HTTP deve ser 201
    E a interação devolvida deve ter "status" igual a "pending"
    E a interação devolvida deve ter "contextType" igual a "collaboration"
    E a interação devolvida deve ter "fromUserId" igual ao id de "Ana"
    E a interação devolvida deve ter "toUserId" igual ao id de "Bruno"
    E o estado dessa interação para "Bruno" deve ser "pending"

  Cenário: Auto-interação
    Quando "Ana" registra uma interação "social" com ela mesma
    Então o código de estado HTTP deve ser 400
    E "Ana" não deve ter interações

  Cenário: Contexto fora do catálogo
    Quando "Ana" registra uma interação "romance" com "Bruno"
    Então o código de estado HTTP deve ser 400
    E "Ana" não deve ter interações

  Cenário: Destinatário inexistente
    Quando "Ana" registra uma interação "social" com um utilizador inexistente
    Então o código de estado HTTP deve ser 404

  Cenário: Confirmação pelo destinatário
    Dado "Ana" pediu uma interação "collaboration" com "Bruno"
    Quando "Bruno" confirma essa interação
    Então o código de estado HTTP deve ser 200
    E a interação devolvida deve ter "status" igual a "confirmed"
    E o campo "confirmedAt" deve ser uma string não vazia
    E o estado dessa interação para "Ana" deve ser "confirmed"

  Cenário: Recusa pelo destinatário
    Dado "Ana" pediu uma interação "transaction" com "Bruno"
    Quando "Bruno" recusa essa interação
    Então o código de estado HTTP deve ser 200
    E a interação devolvida deve ter "status" igual a "declined"
    E o campo "declinedAt" deve ser uma string não vazia

  Cenário: Quem pediu tenta confirmar
    Dado "Ana" pediu uma interação "collaboration" com "Bruno"
    Quando "Ana" confirma essa interação
    Então o código de estado HTTP deve ser 403
    E o estado dessa interação para "Ana" deve ser "pending"

  Cenário: Terceiro tenta confirmar interação de outras pessoas
    Dado "Ana" pediu uma interação "community" com "Bruno"
    Quando "Carla" confirma essa interação
    Então o código de estado HTTP deve ser 403
    E o estado dessa interação para "Bruno" deve ser "pending"

  Cenário: Transição a partir de estado final
    Dado "Ana" pediu uma interação "social" com "Bruno"
    E "Bruno" recusa essa interação
    Quando "Bruno" confirma essa interação
    Então o código de estado HTTP deve ser 409
    E o estado dessa interação para "Bruno" deve ser "declined"

  Cenário: Interação inexistente
    Quando "Bruno" confirma a interação "00000000-0000-4000-8000-000000000000"
    Então o código de estado HTTP deve ser 404

  Cenário: Pedido pendente repetido no mesmo contexto
    Dado "Ana" pediu uma interação "social" com "Bruno"
    Quando "Ana" registra uma interação "social" com "Bruno"
    Então o código de estado HTTP deve ser 409

  Cenário: Confirmar sem autenticação
    Dado "Ana" pediu uma interação "social" com "Bruno"
    Quando faço um POST para confirmar essa interação sem autorização
    Então o código de estado HTTP deve ser 401

  Cenário: Listar as minhas interações com filtros
    Dado "Ana" pediu uma interação "collaboration" com "Bruno"
    E "Bruno" confirma essa interação
    E "Carla" pediu uma interação "community" com "Bruno"
    Então a lista de interações de "Bruno" com "" deve ter 2 itens
    E a lista de interações de "Bruno" com "?status=pending" deve ter 1 item
    E a lista de interações de "Bruno" com "?status=confirmed&context=collaboration" deve ter 1 item
    E a lista de interações de "Bruno" com "?context=transaction" deve ter 0 itens
    E a lista de interações de "Bruno" com "?direction=sent" deve ter 0 itens
    E a lista de interações de "Ana" com "?direction=sent" deve ter 1 item

  Cenário: Filtro com valor fora do catálogo
    Quando "Bruno" lista as suas interações com "?status=aprovada"
    Então o código de estado HTTP deve ser 400
