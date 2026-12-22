// The anatomy pages of the components of a computer: one list read by the
// Library menu, the foot of the Hardware page and the foot of each
// anatomy page. Adding a component is one entry here plus its page.

import type { Lang } from '../i18n.ts'

export interface Component {
  key: string // its page key in src/pages.ts
  url: string // its address under /library/
  name: { en: string; fr: string }
  line: { en: string; fr: string }
  icon: string // its drawing in the Library menu: paths on a 24 × 24 grid, stroked
}

export const COMPONENTS: Component[] = [
  {
    key: 'library-hardware-cpu', url: 'hardware/cpu',
    icon: 'M7 7h10v10H7zM10 10h4v4h-4zM9 7V4M12 7V4M15 7V4M9 20v-3M12 20v-3M15 20v-3M7 9H4M7 12H4M7 15H4M20 9h-3M20 12h-3M20 15h-3',
    name: { en: 'CPU', fr: 'CPU' },
    line: { en: 'One instruction followed from the socket to the transistor.', fr: 'Une instruction suivie du socket jusqu’au transistor.' },
  },
  {
    key: 'library-hardware-ram', url: 'hardware/ram',
    icon: 'M3 7h18v9H3zM6 10h2.5v3H6zM10.75 10h2.5v3h-2.5zM15.5 10H18v3h-2.5zM5 16v2.5M8 16v2.5M11 16v2.5M14 16v2.5M17 16v2.5',
    name: { en: 'RAM', fr: 'RAM' },
    line: { en: 'One read followed from the module down to the cell.', fr: 'Une lecture suivie de la barrette jusqu’à la cellule.' },
  },
  {
    key: 'library-hardware-ssd', url: 'hardware/ssd',
    icon: 'M3 8h18v8H3zM6 10.5h3v3H6zM11 10.5h3v3h-3zM16 10.5h2.5v3H16zM3 10.5H1.5M3 13.5H1.5',
    name: { en: 'SSD', fr: 'SSD' },
    line: { en: 'One 4 KiB write followed from the connector down to the cell.', fr: 'Une écriture de 4 Kio suivie du connecteur jusqu’à la cellule.' },
  },
  {
    key: 'library-hardware-nic', url: 'hardware/nic',
    icon: 'M5 3v18M5 6h15v10H5zM8 16v2.5h7V16M8 9h4v4H8zM15 9.5h2.5M15 12.5h2.5',
    name: { en: 'Network card', fr: 'Carte réseau' },
    line: { en: 'One packet followed from the fibre to the socket buffer.', fr: 'Un paquet suivi de la fibre jusqu’au tampon du socket.' },
  },
  {
    key: 'library-hardware-gpu', url: 'hardware/gpu',
    icon: 'M3 4v16M3 7h18v9H3zM7 16v2.5h6V16M8.5 14a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM16 14a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    name: { en: 'GPU', fr: 'GPU' },
    line: { en: 'One draw call followed from the card down to the transistor.', fr: 'Un appel de dessin suivi de la carte jusqu’au transistor.' },
  },
  {
    key: 'library-hardware-motherboard', url: 'hardware/motherboard',
    icon: 'M4 3h16v18H4zM7 6h5v5H7zM15 6v6M17.5 6v6M7 14.5h10M7 17.5h7',
    name: { en: 'Motherboard', fr: 'Carte mère' },
    line: { en: 'One start-up followed from the button to the signal of a PCI Express lane.', fr: 'Un démarrage suivi du bouton jusqu’au signal d’une voie PCI Express.' },
  },
  {
    key: 'library-hardware-display', url: 'hardware/display',
    icon: 'M3 4h18v12H3zM9 20h6M12 16v4M6 13V9M9 13V7M12 13v-3',
    name: { en: 'Display', fr: 'Écran' },
    line: { en: 'One pixel followed from the cable to the light that leaves the screen.', fr: 'Un pixel suivi du câble jusqu’à la lumière qui sort de l’écran.' },
  },
  {
    key: 'library-hardware-psu', url: 'hardware/psu',
    icon: 'M3 6h18v12H3zM9 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM15.5 9.5h3M15.5 12h3M15.5 14.5h3',
    name: { en: 'Power supply', fr: 'Alimentation' },
    line: { en: 'One mains cycle followed from the wall socket to a steady 12 V.', fr: 'Une période du secteur suivie de la prise jusqu’à un 12 V stable.' },
  },
  {
    key: 'library-hardware-wifi', url: 'hardware/wifi',
    icon: 'M3.5 9.5a12 12 0 0 1 17 0M6.5 12.75a7.75 7.75 0 0 1 11 0M9.5 16a3.5 3.5 0 0 1 5 0M12 19.5v.01',
    name: { en: 'Wi-Fi chip', fr: 'Puce Wi-Fi' },
    line: { en: 'One frame followed from the antenna to the memory.', fr: 'Une trame suivie de l’antenne jusqu’à la mémoire.' },
  },
  {
    key: 'library-hardware-keyboard', url: 'hardware/keyboard',
    icon: 'M2.5 6.5h19v11h-19zM6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M6 14h.01M9 14h6M18 14h.01',
    name: { en: 'Keyboard', fr: 'Clavier' },
    line: { en: 'One key press followed from the finger to the character.', fr: 'Un appui suivi du doigt jusqu’au caractère.' },
  },
  {
    key: 'library-hardware-npu', url: 'hardware/npu',
    icon: 'M4 4h16v16H4zM8 4v16M12 4v16M16 4v16M4 8h16M4 12h16M4 16h16',
    name: { en: 'AI accelerator', fr: 'Accélérateur IA' },
    line: { en: 'One matrix multiplication followed from the card to a single multiplier.', fr: 'Une multiplication de matrices suivie de la carte jusqu’à un seul multiplieur.' },
  },
]

const root = (lang: Lang) => (lang === 'fr' ? '/fr' : '')

// an entry by its page key
export const componentOf = (key: string) => {
  const c = COMPONENTS.find((c) => c.key === key)
  if (!c) throw new Error(`no component ${key}`)
  return c
}

export const componentHref = (c: Component, lang: Lang) => `${root(lang)}/library/${c.url}/`

// the foot of the Hardware page: one card per drawn component
export function componentsBand(lang: Lang) {
  const fr = lang === 'fr'
  return `<section class="sec-chapter cmp-foot" aria-labelledby="cmp-band-h"><div class="sec-head"><h2 id="cmp-band-h">${fr ? 'Anatomies des composants' : 'Anatomy of the components'}</h2><p>${fr ? 'Chaque composant ouvert et dessiné niveau par niveau, du boîtier jusqu’au silicium.' : 'Each component opened up and drawn level by level, from the package down to the silicon.'}</p></div><ul>${COMPONENTS.map((c) => `<li><a href="${componentHref(c, lang)}"><b>${c.name[lang]}</b><span>${c.line[lang]}</span><i>${fr ? '5 niveaux de zoom →' : '5 zoom levels →'}</i></a></li>`).join('')}</ul></section>`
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
  const list = `<ul>${others.map((c) => `<li><a href="${componentHref(c, lang)}"><b>${c.name[lang]}</b><span>${c.line[lang]}</span></a></li>`).join('')}</ul>`
  return `<section class="sec-chapter cmp-foot" aria-labelledby="cmp-foot-h"><div class="sec-head"><h2 id="cmp-foot-h">${fr ? 'Autres composants' : 'Other components'}</h2></div>${list}<p><a class="sec-btn small" href="${root(lang)}/library/hardware/">${fr ? '← Retour à la page Matériel' : '← Back to the Hardware page'}</a></p></section>`
}
