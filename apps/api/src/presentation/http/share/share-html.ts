import type { ShareMeta } from '../../../application/use-cases/get-share-meta.use-case'

/** Imagem padrão do site (1200×630), usada quando o post/perfil não tem foto pública. */
export const DEFAULT_SHARE_IMAGE_PATH = '/og-image.jpg'

/** Escapa texto para atributo/conteúdo HTML: título e descrição vêm do usuário. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * HTML mínimo para robôs de prévia de link. Não é a página do app: quem lê é o WhatsApp,
 * o Telegram etc., que só olham o `<head>`. O `<body>` traz o mesmo texto e um link para a
 * página real, caso algum cliente mostre o conteúdo.
 */
export function renderShareHtml(meta: ShareMeta, publicWebUrl: string): string {
  const base = publicWebUrl.replace(/\/$/, '')
  const url = `${base}${meta.path}`
  const hasOwnImage = meta.imageUrl !== null
  const image = meta.imageUrl ?? `${base}${DEFAULT_SHARE_IMAGE_PATH}`
  // Post com foto e imagem padrão do site são paisagem; avatar é quadrado e pequeno.
  const largeCard = meta.kind === 'post' || !hasOwnImage
  const e = escapeHtml

  const tags = [
    `<meta charset="UTF-8" />`,
    `<title>${e(meta.title)}</title>`,
    `<meta name="description" content="${e(meta.description)}" />`,
    `<link rel="canonical" href="${e(url)}" />`,
    `<link rel="icon" href="${e(base)}/favicon.ico" sizes="48x48" />`,
    `<meta property="og:type" content="${meta.kind === 'profile' ? 'profile' : 'article'}" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:site_name" content="Gwan Social" />`,
    `<meta property="og:url" content="${e(url)}" />`,
    `<meta property="og:title" content="${e(meta.title)}" />`,
    `<meta property="og:description" content="${e(meta.description)}" />`,
    `<meta property="og:image" content="${e(image)}" />`,
    `<meta property="og:image:secure_url" content="${e(image)}" />`,
    `<meta property="og:image:alt" content="${e(meta.imageAlt)}" />`,
    ...(hasOwnImage
      ? []
      : [
          `<meta property="og:image:type" content="image/jpeg" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
        ]),
    `<meta name="twitter:card" content="${largeCard ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${e(meta.title)}" />`,
    `<meta name="twitter:description" content="${e(meta.description)}" />`,
    `<meta name="twitter:image" content="${e(image)}" />`,
    `<meta name="twitter:image:alt" content="${e(meta.imageAlt)}" />`,
  ]

  return [
    '<!doctype html>',
    '<html lang="pt-BR" prefix="og: https://ogp.me/ns#">',
    '<head>',
    ...tags.map((t) => `  ${t}`),
    '</head>',
    '<body>',
    `  <h1>${e(meta.title)}</h1>`,
    `  <p>${e(meta.description)}</p>`,
    `  <p><a href="${e(url)}">Abrir no Gwan Social</a></p>`,
    '</body>',
    '</html>',
    '',
  ].join('\n')
}
