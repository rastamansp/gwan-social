# language: pt
Funcionalidade: Pré-visualização de link
  Como quem compartilha um post ou perfil no WhatsApp
  Quero que o robô de prévia receba título, descrição e imagem daquela página
  Para o link aparecer com contexto, e não só com a prévia genérica do site

  Cenário: Perfil com HTML no nome aparece escapado
    Dado que gero credenciais de teste únicas
    Quando registo esse utilizador com displayName "<b>Rex</b> \"BDD\"" e email de teste
    Então o código de estado HTTP deve ser 201
    E guardo o accessToken da resposta
    E guardo o id do utilizador autenticado
    Quando peço a prévia do perfil desse utilizador
    Então o código de estado HTTP deve ser 200
    E a resposta deve ser HTML
    E o HTML deve conter "og:title"
    E o HTML deve conter "&lt;b&gt;Rex&lt;/b&gt; &quot;BDD&quot;"
    E o HTML não deve conter "<b>Rex"
    E o HTML deve conter "twitter:card"

  Cenário: Post inexistente não gera prévia
    Quando faço um GET para "/api/v1/share/post/post_inexistente_bdd"
    Então o código de estado HTTP deve ser 404

  Cenário: Perfil inexistente não gera prévia
    Quando faço um GET para "/api/v1/share/user/user_inexistente_bdd"
    Então o código de estado HTTP deve ser 404
