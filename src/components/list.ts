// The anatomy pages of the components of a computer: one list read by the
// Library menu, the band at the top of the Hardware page and the foot of each
// anatomy page. Adding a component is one entry here plus its page.

import type { Lang } from '../i18n.ts'

export interface Component {
  key: string // its page key in src/pages.ts
  url: string // its address under /library/
  name: { en: string; fr: string }
  line: { en: string; fr: string }
}

export const COMPONENTS: Component[] = [
  {
    key: 'library-hardware-cpu', url: 'hardware/cpu',
    name: { en: 'CPU', fr: 'CPU' },
    line: { en: 'One instruction followed from the socket to the transistor.', fr: 'Une instruction suivie du socket jusqu’au transistor.' },
  },
]

const root = (lang: Lang) => (lang === 'fr' ? '/fr' : '')
export const componentHref = (c: Component, lang: Lang) => `${root(lang)}/library/${c.url}/`

// the band at the top of the Hardware page: one card per drawn component
export function componentsBand(lang: Lang) {
  const fr = lang === 'fr'
  return `<section class="cmp-band" aria-labelledby="cmp-band-h"><div><h2 id="cmp-band-h">${fr ? 'Anatomies des composants' : 'Anatomy of the components'}</h2><p>${fr ? 'Chaque composant ouvert et dessiné niveau par niveau, du boîtier jusqu’au silicium.' : 'Each component opened up and drawn level by level, from the package down to the silicon.'}</p></div><ul>${COMPONENTS.map((c) => `<li><a href="${componentHref(c, lang)}"><b>${c.name[lang]}</b><span>${c.line[lang]}</span><i>${fr ? '5 niveaux de zoom →' : '5 zoom levels →'}</i></a></li>`).join('')}</ul></section>`
}

// the trail above an anatomy page's title
export function componentTrail(c: Component, lang: Lang) {
  const fr = lang === 'fr'
  return `<nav class="cmp-trail" aria-label="${fr ? 'Fil d’Ariane' : 'Breadcrumb'}"><a href="${root(lang)}/library/">${fr ? 'Bibliothèque' : 'Library'}</a><span aria-hidden="true">›</span><a href="${root(lang)}/library/hardware/">${fr ? 'Matériel' : 'Hardware'}</a><span aria-hidden="true">›</span><span aria-current="page">${c.name[lang]}</span></nav>`
}

// the foot of an anatomy page: the other components, and the way back
export function componentsFoot(current: string, lang: Lang) {
  const fr = lang === 'fr'
  const others = COMPONENTS.filter((c) => c.key !== current)
  const list = others.length
    ? `<ul>${others.map((c) => `<li><a href="${componentHref(c, lang)}"><b>${c.name[lang]}</b><span>${c.line[lang]}</span></a></li>`).join('')}</ul>`
    : `<p>${fr ? 'La RAM, le SSD et les autres composants suivront.' : 'RAM, the SSD and the other components will follow.'}</p>`
  return `<section class="cmp-foot" aria-labelledby="cmp-foot-h"><h2 id="cmp-foot-h">${fr ? 'Autres composants' : 'Other components'}</h2>${list}<p><a class="sec-btn small" href="${root(lang)}/library/hardware/">${fr ? '← Retour à la page Matériel' : '← Back to the Hardware page'}</a></p></section>`
}
