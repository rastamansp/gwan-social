/**
 * Conjunto de demonstração: perfis fictícios de gatos e cachorros de uma vizinhança de São Paulo,
 * mais duas contas de serviço (passeador e lar temporário) que recebem avaliações de confiança.
 *
 * A conta de login (`demo` / `demo123`) é criada à parte em `seedDemoLogin.ts`.
 *
 * Substitui o fixture editorial (pessoas reais de banco de imagens) e o "Texto vindo do seed":
 * o que aparece no feed, no ranking, em Pessoas e nos perfis precisa fazer sentido para quem
 * navega sem saber que é demo.
 *
 * Datas são relativas ao momento do seed (`daysAgo`), para o feed parecer recente.
 * Fotos: Unsplash (licença Unsplash), conferidas uma a uma — todas são gatos ou cachorros.
 */
import type {
  DomainComment,
  DomainFriendship,
  DomainPost,
  DomainPostMedia,
  DomainPostMention,
  DomainRating,
  DomainUser,
  FixtureDomain,
} from './fixtures.types'

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?q=80&w=1200&auto=format&fit=crop`
const avatar = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=200&h=200&fit=crop&crop=faces`

/** Fotos por apelido; ids conferidos visualmente em 2026-12-17. */
const P = {
  goldenFlor: '1552053831-71594a27632d',
  goldenRetrato: '1558788353-f76d92427f16',
  goldenFilhote: '1507146426996-ef05306b995a',
  goldenFilhoteParque: '1576201836106-db1758fd1c97',
  corgiRetrato: '1537151625747-768eb6cf92b2',
  corgiCoracoes: '1612536057832-2ff7ead58194',
  corgiEAmigo: '1548199973-03cce0bbc87b',
  frenchieCorrente: '1598133894008-61f7fdb8cc3a',
  frenchieMoletom: '1583511655857-d19b40a7a54e',
  frenchieCostas: '1583337130417-3346a1be7dee',
  tigradaRetrato: '1574158622682-e40e69881006',
  tigradaAlmofada: '1518791841217-8f162f1e1131',
  tigradaMesa: '1501820488136-72669149e0d4',
  tigradaBocejo: '1574144611937-0df059b5ef3e',
  laranjaRetrato: '1596854407944-bf87f6fdd49e',
  laranjaJanela: '1573865526739-10659fec78a5',
  laranjaCochilo: '1511044568932-338cba0ad803',
  cinzaOculos: '1533738363-b7f9aef128ce',
  persaBrava: '1513245543132-31f507417b26',
  tollerRetrato: '1544568100-847a948585b9',
  tollerPraia: '1530281700549-e82e7bf110d6',
  tollerGrama: '1588943211346-0908a1fb0b01',
  samoieda: '1529429617124-95b109e86bb8',
  pugPreto: '1517849845537-4d257902454a',
  gataBranca: '1606214174585-fe31582dc6ee',
  gatinhoMao: '1592194996308-7b43878e84a6',
  beagle: '1543466835-00a7907e9de1',
  matilha: '1494947665470-20322015e3a8',
  pastorPraia: '1587300003388-59208cc962cb',
  gataBandana: '1543852786-1cf6624b9987',
  poodleCorrendo: '1534361960057-19889db9621e',
  vira_lataSorriso: '1477884213360-7e9d7dcc1e48',
  gataTricolor: '1514888286974-6c03e2ca1dba',
} as const

export function buildDemoPetsDomain(now: Date = new Date()): FixtureDomain {
  const daysAgo = (days: number, hour = 10, minute = 0): string => {
    const d = new Date(now)
    d.setUTCDate(d.getUTCDate() - days)
    d.setUTCHours(hour + 3, minute, 0, 0) // hora de Brasília → UTC
    // Seed rodado de manhã deixaria o post "de hoje" no futuro (e os comentários depois dele).
    const latest = now.getTime() - 3 * 3_600_000
    return new Date(Math.min(d.getTime(), latest)).toISOString()
  }

  const users: DomainUser[] = [
    { id: 'pet_caramelo', username: 'caramelo', displayName: 'Caramelo', avatarUrl: avatar(P.goldenRetrato), headline: 'Golden retriever · Vila Madalena' },
    { id: 'pet_biscoito', username: 'biscoito.corgi', displayName: 'Biscoito', avatarUrl: avatar(P.corgiRetrato), headline: 'Corgi de perna curta e ego comprido · Pinheiros' },
    { id: 'pet_bolota', username: 'bolota', displayName: 'Bolota', avatarUrl: avatar(P.frenchieCorrente), headline: 'Bulldog francês · modelo a contragosto · Moema' },
    { id: 'pet_nina', username: 'nina.gata', displayName: 'Nina', avatarUrl: avatar(P.tigradaRetrato), headline: 'Gata tigrada · fiscal de almofadas · Vila Madalena' },
    { id: 'pet_mostarda', username: 'mostarda', displayName: 'Mostarda', avatarUrl: avatar(P.laranjaRetrato), headline: 'Gato laranja · especialista em janela · Perdizes' },
    { id: 'pet_fumaca', username: 'fumaca', displayName: 'Fumaça', avatarUrl: avatar(P.cinzaOculos), headline: 'Gato cinza · óculos escuros o ano inteiro' },
    { id: 'pet_dona_fofa', username: 'dona.fofa', displayName: 'Dona Fofa', avatarUrl: avatar(P.persaBrava), headline: 'Persa · crítica de sachê · avalia com rigor' },
    { id: 'pet_mel', username: 'mel.na.praia', displayName: 'Mel', avatarUrl: avatar(P.tollerRetrato), headline: 'Caramela de praia · Santos' },
    { id: 'pet_floco', username: 'floco', displayName: 'Floco', avatarUrl: avatar(P.samoieda), headline: 'Samoieda · 40% cachorro, 60% pelo' },
    { id: 'pet_ziggy', username: 'ziggy.pug', displayName: 'Ziggy', avatarUrl: avatar(P.pugPreto), headline: 'Pug · ronca em dó maior · Butantã' },
    { id: 'pet_luna', username: 'luna', displayName: 'Luna', avatarUrl: avatar(P.gataBranca), headline: 'Gata branca · observadora de passarinho' },
    { id: 'pet_pacoca', username: 'pacoca', displayName: 'Paçoca', avatarUrl: avatar(P.beagle), headline: 'Beagle · colecionador de meias alheias' },
    { id: 'svc_passeios', username: 'passeiosdavila', displayName: 'Passeios da Vila', avatarUrl: avatar(P.matilha), headline: 'Passeio em grupo · Vila Madalena e Pinheiros' },
    { id: 'svc_lar_patas', username: 'quatropatas', displayName: 'Lar Temporário Quatro Patas', avatarUrl: avatar(P.gataBandana), headline: 'Resgate, lar temporário e adoção responsável' },
  ]

  const vilaMadalena = { name: 'Vila Madalena', city: 'São Paulo', country: 'Brasil' }
  const pinheiros = { name: 'Pinheiros', city: 'São Paulo', country: 'Brasil' }

  type PostSeed = Omit<DomainPost, 'visibility'> & { photo: string; alt: string }
  const postSeeds: PostSeed[] = [
    { id: 'post_flor', authorId: 'pet_caramelo', type: 'featured_moment', photo: P.goldenFlor, alt: 'Golden retriever sentado com uma flor amarela na boca', content: 'Trouxe uma flor para a minha humana.\n\nEla disse que era do jardim do vizinho. Detalhes.', createdAt: daysAgo(0, 8, 40), category: 'moments', location: vilaMadalena, tags: ['presente', 'golden', 'jardim'], isTrending: true, isHighestRated: false },
    { id: 'post_3x4', authorId: 'pet_caramelo', type: 'feed_post', photo: P.goldenFilhote, alt: 'Filhote de golden retriever com coleira vermelha', content: 'Foto 3x4 do dia em que cheguei em casa.\n\nColeira vermelha, zero noção de nada. Continuo sem noção, mas agora sou grande.', createdAt: daysAgo(6, 19, 10), category: 'photos', tags: ['tbt', 'filhote'], isTrending: false, isHighestRated: false },
    { id: 'post_parque', authorId: 'pet_caramelo', type: 'feed_post', photo: P.goldenFilhoteParque, alt: 'Filhote de golden correndo na grama ao pôr do sol', content: 'Primeira vez no parque, há dois anos.\n\nCorri até cansar. Cansei em quatro minutos.', createdAt: daysAgo(12, 17, 30), category: 'photos', location: { name: 'Parque Villa-Lobos', city: 'São Paulo', country: 'Brasil' }, tags: ['tbt', 'parque'], isTrending: false, isHighestRated: false },
    { id: 'post_coracoes', authorId: 'pet_biscoito', type: 'featured_moment', photo: P.corgiCoracoes, alt: 'Corgi com corações vermelhos de feltro', content: 'Ensaio de fim de ano.\n\nOs corações são de feltro. O amor é de verdade. O petisco depois da foto também.', createdAt: daysAgo(2, 11, 0), category: 'moments', location: pinheiros, tags: ['ensaio', 'corgi'], isTrending: true, isHighestRated: true },
    { id: 'post_turma', authorId: 'pet_biscoito', type: 'feed_post', photo: P.corgiEAmigo, alt: 'Corgi e um yorkshire caminhando lado a lado na terra', content: 'Passeio de hoje cedo com a turma do Passeios da Vila.\n\nO da direita é o Pipoca, que fala o caminho inteiro.', createdAt: daysAgo(4, 7, 50), category: 'moments', location: { name: 'Praça do Pôr do Sol', city: 'São Paulo', country: 'Brasil' }, tags: ['passeio', 'amigos'], isTrending: false, isHighestRated: false },
    { id: 'post_moletom', authorId: 'pet_bolota', type: 'feed_post', photo: P.frenchieMoletom, alt: 'Bulldog francês de moletom amarelo sentado em fundo azul', content: 'Moletom novo.\n\nNão pedi, não gostei, mas reconheço que fica bem em foto.', createdAt: daysAgo(3, 15, 20), category: 'photos', location: { name: 'Moema', city: 'São Paulo', country: 'Brasil' }, tags: ['look', 'frenchie'], isTrending: false, isHighestRated: false },
    { id: 'post_costas', authorId: 'pet_bolota', type: 'feed_post', photo: P.frenchieCostas, alt: 'Bulldog francês de moletom amarelo visto de costas', content: 'Visto de costas também funciona.\n\nÉ o meu lado preferido: o que não aparece na câmera.', createdAt: daysAgo(3, 15, 25), category: 'photos', tags: ['look'], isTrending: false, isHighestRated: false },
    { id: 'post_almofada', authorId: 'pet_nina', type: 'feed_post', photo: P.tigradaAlmofada, alt: 'Gata tigrada deitada no sofá', content: 'A almofada é minha.\n\nSempre foi. O sofá veio junto.', createdAt: daysAgo(1, 14, 0), category: 'moments', location: vilaMadalena, tags: ['sofá', 'território'], isTrending: false, isHighestRated: false },
    { id: 'post_mesa', authorId: 'pet_nina', type: 'feed_post', photo: P.tigradaMesa, alt: 'Gata tigrada sentada em cima da mesa da cozinha', content: 'Inspeção da mesa do café concluída.\n\nNenhuma migalha passou. Relatório entregue com um miado às 5h40.', createdAt: daysAgo(5, 6, 30), category: 'moments', tags: ['cozinha', 'rotina'], isTrending: false, isHighestRated: false },
    { id: 'post_bocejo', authorId: 'pet_nina', type: 'feed_post', photo: P.tigradaBocejo, alt: 'Gato tigrado bocejando de boca aberta', content: 'Acordei agora.\n\nSão quatro da tarde.', createdAt: daysAgo(8, 9, 0), category: 'photos', tags: ['cochilo'], isTrending: true, isHighestRated: false },
    { id: 'post_janela', authorId: 'pet_mostarda', type: 'feed_post', photo: P.laranjaJanela, alt: 'Gato laranja deitado olhando para cima', content: 'Pôr do sol na janela da sala.\n\nTirei um cochilo de duas horas. Nenhum arrependimento.', createdAt: daysAgo(2, 18, 15), category: 'moments', location: { name: 'Perdizes', city: 'São Paulo', country: 'Brasil' }, tags: ['janela', 'cochilo'], isTrending: false, isHighestRated: false },
    { id: 'post_sabado', authorId: 'pet_mostarda', type: 'feed_post', photo: P.laranjaCochilo, alt: 'Gato laranja dormindo de barriga para cima', content: 'Dia sem compromisso.\n\nNem com o pote de ração, que encheram atrasado.', createdAt: daysAgo(9, 13, 0), category: 'photos', tags: ['preguiça'], isTrending: false, isHighestRated: false },
    { id: 'post_verao', authorId: 'pet_fumaca', type: 'featured_moment', photo: P.cinzaOculos, alt: 'Gato cinza usando óculos escuros redondos', content: 'Verão chegando e eu já pronto.\n\nProtetor solar, não: ninguém passa creme neste pelo.', createdAt: daysAgo(4, 12, 0), category: 'moments', tags: ['verão', 'estilo'], isTrending: true, isHighestRated: false },
    { id: 'post_sache', authorId: 'pet_dona_fofa', type: 'feed_post', photo: P.persaBrava, alt: 'Gata persa de cara fechada olhando para a câmera', content: 'Avaliei o sachê novo: uma estrela.\n\nTextura duvidosa, aroma pretensioso. Comi tudo por educação.', createdAt: daysAgo(6, 20, 0), category: 'moments', tags: ['crítica', 'sachê'], isTrending: false, isHighestRated: false },
    { id: 'post_mar', authorId: 'pet_mel', type: 'featured_moment', photo: P.tollerPraia, alt: 'Cachorra caramela correndo na beira do mar', content: 'Primeiro banho de mar da temporada.\n\nA água estava gelada e eu entrei mesmo assim. Depois rolei na areia, que é a parte que a minha humana menos gosta.', createdAt: daysAgo(3, 7, 15), category: 'moments', location: { name: 'Praia do Gonzaga', city: 'Santos', country: 'Brasil' }, tags: ['praia', 'verão'], isTrending: true, isHighestRated: true },
    { id: 'post_grama', authorId: 'pet_mel', type: 'feed_post', photo: P.tollerGrama, alt: 'Cachorra deitada na grama com as orelhas abertas', content: 'Grama recém-cortada é outra coisa.', createdAt: daysAgo(10, 16, 40), category: 'photos', location: { name: 'Santos', city: 'Santos', country: 'Brasil' }, tags: ['grama'], isTrending: false, isHighestRated: false },
    { id: 'post_escova', authorId: 'pet_floco', type: 'feed_post', photo: P.samoieda, alt: 'Samoieda branco sorrindo no quintal', content: 'Fui escovado hoje.\n\nCom o pelo que saiu dava para montar outro cachorro. Se aparecer um Floco 2 por aí, não é parente.', createdAt: daysAgo(7, 10, 30), category: 'moments', tags: ['banho', 'pelo'], isTrending: false, isHighestRated: false },
    { id: 'post_cracha', authorId: 'pet_ziggy', type: 'feed_post', photo: P.pugPreto, alt: 'Pug preto de blusa cinza em fundo amarelo', content: 'Retrato oficial para o crachá do condomínio.\n\nO porteiro pediu para eu sorrir. Este é o sorriso.', createdAt: daysAgo(11, 11, 10), category: 'photos', location: { name: 'Butantã', city: 'São Paulo', country: 'Brasil' }, tags: ['retrato', 'pug'], isTrending: false, isHighestRated: false },
    { id: 'post_passarinho', authorId: 'pet_luna', type: 'feed_post', photo: P.gataBranca, alt: 'Gata branca de olhos claros olhando para o lado', content: 'Passei o dia na janela vendo passarinho.\n\nNenhum desceu para conversar. Amanhã tento de novo.', createdAt: daysAgo(2, 17, 0), category: 'moments', tags: ['janela', 'passarinho'], isTrending: false, isHighestRated: false },
    { id: 'post_palavra', authorId: 'pet_luna', type: 'feed_post', photo: P.gatinhoMao, alt: 'Filhote de gato com a pata levantada', content: 'Eu com três meses pedindo a palavra.\n\nAinda estou esperando a vez.', createdAt: daysAgo(14, 15, 0), category: 'photos', tags: ['tbt', 'filhote'], isTrending: false, isHighestRated: false },
    { id: 'post_meia', authorId: 'pet_pacoca', type: 'feed_post', photo: P.beagle, alt: 'Beagle sorrindo de boca aberta', content: 'Achei uma meia.\n\nNão vou devolver. É a sétima da coleção, e ninguém lá em casa tem um par completo.', createdAt: daysAgo(1, 9, 20), category: 'moments', tags: ['meia', 'coleção'], isTrending: false, isHighestRated: false },
    { id: 'post_turma7h', authorId: 'svc_passeios', type: 'feed_post', photo: P.matilha, alt: 'Cinco cachorros de guia passeando juntos numa calçada', content: 'Turma das 7h completa!\n\nCinco cachorros e nenhuma guia embolada (dessa vez). Ainda temos duas vagas na turma das 17h.', createdAt: daysAgo(5, 7, 30), category: 'moments', location: vilaMadalena, tags: ['passeio', 'grupo'], isTrending: false, isHighestRated: false },
    { id: 'post_asfalto', authorId: 'svc_passeios', type: 'feed_post', photo: P.pastorPraia, alt: 'Cachorro tricolor sorrindo ao ar livre', content: 'Dica de verão: passeio só antes das 9h ou depois das 17h.\n\nAsfalto quente queima a pata. Se a sua mão não aguenta cinco segundos no chão, a pata dele também não.', createdAt: daysAgo(9, 8, 0), category: 'moments', tags: ['dica', 'verão'], isTrending: false, isHighestRated: false },
    { id: 'post_algodao', authorId: 'svc_lar_patas', type: 'featured_moment', photo: P.poodleCorrendo, alt: 'Cachorro branco de pelo encaracolado correndo na grama', content: 'O Algodão procura uma casa.\n\nDois anos, vacinado, castrado e com energia para dar e vender. Feira de adoção no sábado, às 10h, na praça Benedito Calixto.', createdAt: daysAgo(1, 12, 0), category: 'moments', location: pinheiros, tags: ['adoção', 'feira'], isTrending: true, isHighestRated: false },
    { id: 'post_taina', authorId: 'svc_lar_patas', type: 'feed_post', photo: P.gataBandana, alt: 'Gata branca e cinza de bandana amarela miando', content: 'Adotada!\n\nA Tainá foi para a casa nova ontem, já de bandana. Obrigado a todo mundo que compartilhou.', createdAt: daysAgo(7, 18, 0), category: 'moments', tags: ['adotada'], isTrending: false, isHighestRated: true },
    { id: 'post_domingo', authorId: 'svc_lar_patas', type: 'feed_post', photo: P.vira_lataSorriso, alt: 'Cachorro preto e branco sorrindo numa calçada', content: 'Adotado!\n\nO Domingo agora mora em Perdizes e já ganhou até um vizinho gato. Oi, Mostarda!', createdAt: daysAgo(13, 10, 0), category: 'moments', location: { name: 'Perdizes', city: 'São Paulo', country: 'Brasil' }, tags: ['adotado'], isTrending: false, isHighestRated: false },
    { id: 'post_mimosa', authorId: 'svc_lar_patas', type: 'feed_post', photo: P.gataTricolor, alt: 'Gata branca e preta apoiada numa mesa', content: 'A Mimosa está no lar temporário há um mês.\n\nCalma, carinhosa e fã de caixa de papelão. Pede tutor com paciência para o primeiro dia.', createdAt: daysAgo(16, 14, 0), category: 'moments', tags: ['adoção', 'gata'], isTrending: false, isHighestRated: false },
  ]

  const posts: DomainPost[] = postSeeds.map(({ photo: _p, alt: _a, ...post }) => ({
    ...post,
    visibility: 'public',
  }))

  const postMedia: DomainPostMedia[] = postSeeds.map((p) => ({
    id: `media_${p.id.slice('post_'.length)}`,
    postId: p.id,
    type: 'image',
    url: photo(p.photo),
    alt: p.alt,
    position: 0,
  }))

  const postAt = new Map(posts.map((p) => [p.id, p.createdAt]))
  /** Instante depois do post, em minutos — comentário e avaliação nunca antecedem o post. */
  const after = (postId: string, minutes: number): string =>
    new Date(new Date(postAt.get(postId)!).getTime() + minutes * 60_000).toISOString()

  const c = (id: string, postId: string, authorId: string, minutes: number, text: string): DomainComment => ({
    id: `comment_${id}`,
    postId,
    authorId,
    text,
    createdAt: after(postId, minutes),
  })
  const comments: DomainComment[] = [
    c('flor1', 'post_flor', 'pet_pacoca', 12, 'O vizinho é o dono da minha meia número quatro. Estamos quites.'),
    c('flor2', 'post_flor', 'pet_nina', 40, 'Flor não se come. Fica a dica.'),
    c('coracoes1', 'post_coracoes', 'pet_bolota', 25, 'Também fiz ensaio esta semana. Não quero falar sobre isso.'),
    c('coracoes2', 'post_coracoes', 'pet_mel', 60, 'Que foto linda, Biscoito!'),
    c('turma1', 'post_turma', 'svc_passeios', 30, 'O Pipoca manda um abraço. E pede para você andar mais devagar.'),
    c('moletom1', 'post_moletom', 'pet_fumaca', 18, 'Amarelo é tendência. Confia.'),
    c('moletom2', 'post_moletom', 'pet_dona_fofa', 50, 'Cor ousada para um cachorro tão baixo.'),
    c('almofada1', 'post_almofada', 'pet_mostarda', 20, 'Concordo. Lá em casa a regra é a mesma.'),
    c('bocejo1', 'post_bocejo', 'pet_ziggy', 45, 'Representou todos nós.'),
    c('verao1', 'post_verao', 'pet_luna', 35, 'Onde comprou? Preciso para a janela.'),
    c('verao2', 'post_verao', 'pet_dona_fofa', 90, 'Óculos bonitos. A pose, nem tanto.'),
    c('sache1', 'post_sache', 'pet_mostarda', 15, 'Eu comi o mesmo e achei ótimo. Mas eu acho tudo ótimo.'),
    c('mar1', 'post_mar', 'pet_floco', 40, 'Se eu entro no mar, levo três dias para secar.'),
    c('mar2', 'post_mar', 'pet_caramelo', 70, 'Me chama na próxima!'),
    c('escova1', 'post_escova', 'pet_caramelo', 22, 'Eu também solto, mas sou mais discreto.'),
    c('passarinho1', 'post_passarinho', 'pet_nina', 30, 'Eles nunca descem. É um mistério.'),
    c('meia1', 'post_meia', 'pet_caramelo', 15, 'Sete? Respeito.'),
    c('turma7h1', 'post_turma7h', 'pet_biscoito', 45, 'Melhor horário do dia.'),
    c('asfalto1', 'post_asfalto', 'pet_mel', 60, 'Aqui em Santos a areia também queima!'),
    c('algodao1', 'post_algodao', 'pet_floco', 50, 'Branco e fofo como eu. Adotem!'),
    c('algodao2', 'post_algodao', 'pet_caramelo', 80, 'Compartilhado com a minha humana. Ela disse "não" três vezes, o que é quase um sim.'),
    c('taina1', 'post_taina', 'pet_luna', 30, 'Que bandana linda. Boa sorte, Tainá!'),
    c('domingo1', 'post_domingo', 'pet_mostarda', 120, 'Já nos conhecemos pela janela. Ele late, eu ignoro. Bom vizinho.'),
  ]

  /** Avaliação de um perfil sobre o autor do post, no contexto daquele post. */
  const r = (
    id: string,
    postId: string,
    reviewerId: string,
    value: number,
    comment: string,
    contextType = 'social',
    minutes = 30,
  ): DomainRating => ({
    id: `rating_${id}`,
    reviewerId,
    revieweeId: posts.find((p) => p.id === postId)!.authorId,
    postId,
    value,
    comment,
    createdAt: after(postId, minutes),
    contextType,
    interactionId: null,
  })
  const ratings: DomainRating[] = [
    r('flor_nina', 'post_flor', 'pet_nina', 4, 'Gesto bonito, origem duvidosa.'),
    r('flor_mel', 'post_flor', 'pet_mel', 5, 'Cavalheiro.'),
    r('flor_fofa', 'post_flor', 'pet_dona_fofa', 3, 'Flor roubada não conta.'),
    r('parque_luna', 'post_parque', 'pet_luna', 5, 'Fofura máxima.'),
    r('coracoes_mel', 'post_coracoes', 'pet_mel', 5, 'Fotógrafo merece aumento.'),
    r('coracoes_bolota', 'post_coracoes', 'pet_bolota', 5, 'Ele sabe posar. Eu não.'),
    r('coracoes_fofa', 'post_coracoes', 'pet_dona_fofa', 4, 'Aceitável.'),
    r('turma_ziggy', 'post_turma', 'pet_ziggy', 5, 'Turma boa.'),
    r('moletom_fumaca', 'post_moletom', 'pet_fumaca', 4, 'Estilo em evolução.'),
    r('moletom_fofa', 'post_moletom', 'pet_dona_fofa', 2, 'O moletom tentou.'),
    r('almofada_mostarda', 'post_almofada', 'pet_mostarda', 5, 'Postura impecável.'),
    r('almofada_caramelo', 'post_almofada', 'pet_caramelo', 4, 'Já fui expulso dessa almofada. Mereceu.'),
    r('bocejo_ziggy', 'post_bocejo', 'pet_ziggy', 5, 'Verdade pura.'),
    r('janela_luna', 'post_janela', 'pet_luna', 5, 'Vizinho de janela exemplar.'),
    r('janela_fofa', 'post_janela', 'pet_dona_fofa', 3, 'Cochilo curto.'),
    r('verao_luna', 'post_verao', 'pet_luna', 5, 'Ícone.'),
    r('verao_bolota', 'post_verao', 'pet_bolota', 4, 'Só faltou o moletom.'),
    r('verao_fofa', 'post_verao', 'pet_dona_fofa', 3, 'Pose forçada.'),
    r('sache_mostarda', 'post_sache', 'pet_mostarda', 3, 'Muito exigente.'),
    r('sache_nina', 'post_sache', 'pet_nina', 3, 'Comeu tudo, então gostou.'),
    r('sache_fumaca', 'post_sache', 'pet_fumaca', 2, 'Crítica sem ter provado o meu.'),
    r('mar_caramelo', 'post_mar', 'pet_caramelo', 5, 'Coragem.'),
    r('mar_floco', 'post_mar', 'pet_floco', 5, 'Admiro de longe, seco.'),
    r('mar_biscoito', 'post_mar', 'pet_biscoito', 5, 'Foto do ano.'),
    r('mar_fofa', 'post_mar', 'pet_dona_fofa', 4, 'Areia demais, mas bonito.'),
    r('escova_caramelo', 'post_escova', 'pet_caramelo', 4, 'Solidário.'),
    r('cracha_bolota', 'post_cracha', 'pet_bolota', 4, 'Sorriso convincente.'),
    r('cracha_fofa', 'post_cracha', 'pet_dona_fofa', 2, 'Não vi sorriso.'),
    r('passarinho_nina', 'post_passarinho', 'pet_nina', 5, 'Persistência.'),
    r('meia_caramelo', 'post_meia', 'pet_caramelo', 5, 'Coleção de respeito.'),
    r('meia_fofa', 'post_meia', 'pet_dona_fofa', 2, 'Furto é furto.'),
    // Serviços: reputação de confiança, dada por quem usou o serviço.
    r('passeio_biscoito', 'post_turma7h', 'pet_biscoito', 5, 'Pontual e cuidadoso. Volto sempre cansado e feliz.', 'trust'),
    r('passeio_caramelo', 'post_turma7h', 'pet_caramelo', 5, 'Me devolveram limpo. Bom, quase.', 'trust', 60),
    r('passeio_pacoca', 'post_turma7h', 'pet_pacoca', 4, 'Ótimo passeio, mas não me deixaram pegar a meia do parque.', 'trust', 90),
    r('asfalto_mel', 'post_asfalto', 'pet_mel', 5, 'Dica que salva pata.', 'trust'),
    r('algodao_floco', 'post_algodao', 'pet_floco', 5, 'Trabalho bonito.', 'trust'),
    r('taina_luna', 'post_taina', 'pet_luna', 5, 'Adoção responsável de verdade.', 'trust'),
    r('domingo_mostarda', 'post_domingo', 'pet_mostarda', 5, 'Entregaram um ótimo vizinho.', 'trust', 150),
  ]

  const pair = (userId: string, friendUserId: string): DomainFriendship => ({
    userId,
    friendUserId,
    status: 'accepted',
  })
  const friendships: DomainFriendship[] = [
    pair('pet_caramelo', 'pet_biscoito'),
    pair('pet_caramelo', 'pet_pacoca'),
    pair('pet_caramelo', 'pet_nina'),
    pair('pet_caramelo', 'pet_mel'),
    pair('pet_caramelo', 'pet_floco'),
    pair('pet_caramelo', 'svc_passeios'),
    pair('pet_biscoito', 'pet_bolota'),
    pair('pet_biscoito', 'svc_passeios'),
    pair('pet_pacoca', 'svc_passeios'),
    pair('pet_nina', 'pet_mostarda'),
    pair('pet_nina', 'pet_luna'),
    pair('pet_mostarda', 'pet_luna'),
    pair('pet_mostarda', 'svc_lar_patas'),
    pair('pet_fumaca', 'pet_luna'),
    pair('pet_fumaca', 'pet_bolota'),
    pair('pet_dona_fofa', 'pet_mostarda'),
    pair('pet_mel', 'pet_floco'),
    pair('pet_ziggy', 'pet_bolota'),
    pair('pet_ziggy', 'pet_pacoca'),
    pair('pet_floco', 'svc_lar_patas'),
    pair('pet_luna', 'svc_lar_patas'),
  ]

  const postMentions: DomainPostMention[] = [
    { postId: 'post_turma', userId: 'svc_passeios' },
    { postId: 'post_turma7h', userId: 'pet_caramelo' },
    { postId: 'post_turma7h', userId: 'pet_biscoito' },
    { postId: 'post_turma7h', userId: 'pet_pacoca' },
    { postId: 'post_domingo', userId: 'pet_mostarda' },
  ]

  return { users, posts, postMedia, comments, ratings, friendships, postMentions }
}
