// The anatomy pages of the components of a computer: one list read by the
// Library menu, the foot of the Hardware page and the foot of each
// anatomy page. Adding a component is one entry here plus its page.

import type { Lang } from '../i18n.ts'

export type Group = 'compute' | 'power' | 'senses' | 'links'

// what the components do in the machine: the menu, the Hardware page and the foot of each page follow it
export const GROUPS: { id: Group; en: string; fr: string }[] = [
  { id: 'compute', en: 'Compute and store', fr: 'Calculer et stocker' },
  { id: 'power', en: 'Power and protect', fr: 'Alimenter et protéger' },
  { id: 'senses', en: 'See, touch, hear', fr: 'Voir, toucher, entendre' },
  { id: 'links', en: 'Connect and locate', fr: 'Relier et situer' },
]

export interface Component {
  key: string // its page key in src/pages.ts
  url: string // its address under /library/
  group: Group
  name: { en: string; fr: string }
  line: { en: string; fr: string }
  icon: string // its drawing in the Library menu: paths on a 24 × 24 grid, stroked
}

export const COMPONENTS: Component[] = [
  {
    key: 'library-hardware-cpu', url: 'hardware/cpu', group: 'compute',
    icon: 'M7 7h10v10H7zM10 10h4v4h-4zM9 7V4M12 7V4M15 7V4M9 20v-3M12 20v-3M15 20v-3M7 9H4M7 12H4M7 15H4M20 9h-3M20 12h-3M20 15h-3',
    name: { en: 'CPU', fr: 'CPU' },
    line: { en: 'One instruction followed from the socket to the transistor.', fr: 'Une instruction suivie du socket jusqu’au transistor.' },
  },
  {
    key: 'library-hardware-ram', url: 'hardware/ram', group: 'compute',
    icon: 'M3 7h18v9H3zM6 10h2.5v3H6zM10.75 10h2.5v3h-2.5zM15.5 10H18v3h-2.5zM5 16v2.5M8 16v2.5M11 16v2.5M14 16v2.5M17 16v2.5',
    name: { en: 'RAM', fr: 'RAM' },
    line: { en: 'One read followed from the module down to the cell.', fr: 'Une lecture suivie de la barrette jusqu’à la cellule.' },
  },
  {
    key: 'library-hardware-ssd', url: 'hardware/ssd', group: 'compute',
    icon: 'M3 8h18v8H3zM6 10.5h3v3H6zM11 10.5h3v3h-3zM16 10.5h2.5v3H16zM3 10.5H1.5M3 13.5H1.5',
    name: { en: 'SSD', fr: 'SSD' },
    line: { en: 'One 4 KiB write followed from the connector down to the cell.', fr: 'Une écriture de 4 Kio suivie du connecteur jusqu’à la cellule.' },
  },
  {
    key: 'library-hardware-hdd', url: 'hardware/hdd', group: 'compute',
    icon: 'M4 3h16v18H4zM12 14.5a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 9.5h.01M7 18.5l5.5-6',
    name: { en: 'Hard drive', fr: 'Disque dur' },
    line: { en: 'One read followed from the request to the magnetic grains.', fr: 'Une lecture suivie de la demande jusqu’aux grains magnétiques.' },
  },
  {
    key: 'library-hardware-gpu', url: 'hardware/gpu', group: 'compute',
    icon: 'M3 4v16M3 7h18v9H3zM7 16v2.5h6V16M8.5 14a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM16 14a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    name: { en: 'GPU', fr: 'GPU' },
    line: { en: 'One draw call followed from the card down to the transistor.', fr: 'Un appel de dessin suivi de la carte jusqu’au transistor.' },
  },
  {
    key: 'library-hardware-npu', url: 'hardware/npu', group: 'compute',
    icon: 'M4 4h16v16H4zM8 4v16M12 4v16M16 4v16M4 8h16M4 12h16M4 16h16',
    name: { en: 'AI accelerator', fr: 'Accélérateur IA' },
    line: { en: 'One matrix multiplication followed from the card to a single multiplier.', fr: 'Une multiplication de matrices suivie de la carte jusqu’à un seul multiplieur.' },
  },
  {
    key: 'library-hardware-motherboard', url: 'hardware/motherboard', group: 'compute',
    icon: 'M4 3h16v18H4zM7 6h5v5H7zM15 6v6M17.5 6v6M7 14.5h10M7 17.5h7',
    name: { en: 'Motherboard', fr: 'Carte mère' },
    line: { en: 'One start-up followed from the button to the signal of a PCI Express lane.', fr: 'Un démarrage suivi du bouton jusqu’au signal d’une voie PCI Express.' },
  },
  {
    key: 'library-hardware-psu', url: 'hardware/psu', group: 'power',
    icon: 'M3 6h18v12H3zM9 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM15.5 9.5h3M15.5 12h3M15.5 14.5h3',
    name: { en: 'Power supply', fr: 'Alimentation' },
    line: { en: 'One mains cycle followed from the wall socket to a steady 12 V.', fr: 'Une période du secteur suivie de la prise jusqu’à un 12 V stable.' },
  },
  {
    key: 'library-hardware-battery', url: 'hardware/battery', group: 'power',
    icon: 'M3 7.5h16v9H3zM19 10.5h2v3h-2zM6 10v4M9.5 10v4M13 10v4',
    name: { en: 'Battery', fr: 'Batterie' },
    line: { en: 'One lithium ion followed from the charger to the running laptop.', fr: 'Un ion lithium suivi du chargeur jusqu’au portable qui tourne.' },
  },
  {
    key: 'library-hardware-cooling', url: 'hardware/cooling', group: 'power',
    icon: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 12c0-3 .5-6 3-6s2 4-3 6M12 12c3 0 6 .5 6 3s-4 2-6-3M12 12c0 3-.5 6-3 6s-2-4 3-6M12 12c-3 0-6-.5-6-3s4-2 6 3',
    name: { en: 'Cooling', fr: 'Refroidissement' },
    line: { en: 'One joule of heat followed from the transistor to the air in the room.', fr: 'Un joule de chaleur suivi du transistor jusqu’à l’air de la pièce.' },
  },
  {
    key: 'library-hardware-tpm', url: 'hardware/tpm', group: 'power',
    icon: 'M5 5h14v14H5zM9 5V2.5M15 5V2.5M9 21.5V19M15 21.5V19M5 9H2.5M5 15H2.5M21.5 9H19M21.5 15H19M12 12.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zM12 12.5V16',
    name: { en: 'Security chip', fr: 'Puce de sécurité' },
    line: { en: 'One disk key followed from the sealed chip to the unlocked drive.', fr: 'Une clé de disque suivie de la puce scellée jusqu’au disque ouvert.' },
  },
  {
    key: 'library-hardware-display', url: 'hardware/display', group: 'senses',
    icon: 'M3 4h18v12H3zM9 20h6M12 16v4M6 13V9M9 13V7M12 13v-3',
    name: { en: 'Display', fr: 'Écran' },
    line: { en: 'One pixel followed from the cable to the light that leaves the screen.', fr: 'Un pixel suivi du câble jusqu’à la lumière qui sort de l’écran.' },
  },
  {
    key: 'library-hardware-touch', url: 'hardware/touch', group: 'senses',
    icon: 'M9 12.5V5.5a1.75 1.75 0 0 1 3.5 0v5.5l5 1.2a2 2 0 0 1 1.5 2.2l-.6 4.1A3 3 0 0 1 15.4 21h-3a4 4 0 0 1-3.2-1.6L5.5 14.5c-.9-1.3.8-2.6 1.9-1.6zM6.5 8a4.5 4.5 0 1 1 8.5 0',
    name: { en: 'Touchscreen', fr: 'Écran tactile' },
    line: { en: 'One touch followed from the fingertip to the button that reacts.', fr: 'Un appui suivi du bout du doigt jusqu’au bouton qui réagit.' },
  },
  {
    key: 'library-hardware-keyboard', url: 'hardware/keyboard', group: 'senses',
    icon: 'M2.5 6.5h19v11h-19zM6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M6 14h.01M9 14h6M18 14h.01',
    name: { en: 'Keyboard', fr: 'Clavier' },
    line: { en: 'One key press followed from the finger to the character.', fr: 'Un appui suivi du doigt jusqu’au caractère.' },
  },
  {
    key: 'library-hardware-mouse', url: 'hardware/mouse', group: 'senses',
    icon: 'M12 3a6 6 0 0 1 6 6v6a6 6 0 0 1-12 0V9a6 6 0 0 1 6-6zM12 3v7M6 10h12M12 6v2',
    name: { en: 'Mouse', fr: 'Souris' },
    line: { en: 'One small movement followed from the desk to the pointer.', fr: 'Un petit geste suivi du bureau jusqu’au pointeur.' },
  },
  {
    key: 'library-hardware-audio', url: 'hardware/audio', group: 'senses',
    icon: 'M4 9.5h4L13 5v14l-5-4.5H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
    name: { en: 'Sound card', fr: 'Carte son' },
    line: { en: 'One note followed from the file to the air that moves.', fr: 'Une note suivie du fichier jusqu’à l’air qui bouge.' },
  },
  {
    key: 'library-hardware-camera', url: 'hardware/camera', group: 'senses',
    icon: 'M3 7h4l2-3h6l2 3h4v12H3zM12 16.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    name: { en: 'Camera', fr: 'Caméra' },
    line: { en: 'A few photons followed from a cheek to one pixel of the photo.', fr: 'Quelques photons suivis d’une joue jusqu’à un pixel de la photo.' },
  },
  {
    key: 'library-hardware-nic', url: 'hardware/nic', group: 'links',
    icon: 'M5 3v18M5 6h15v10H5zM8 16v2.5h7V16M8 9h4v4H8zM15 9.5h2.5M15 12.5h2.5',
    name: { en: 'Network card', fr: 'Carte réseau' },
    line: { en: 'One packet followed from the fibre to the socket buffer.', fr: 'Un paquet suivi de la fibre jusqu’au tampon du socket.' },
  },
  {
    key: 'library-hardware-wifi', url: 'hardware/wifi', group: 'links',
    icon: 'M3.5 9.5a12 12 0 0 1 17 0M6.5 12.75a7.75 7.75 0 0 1 11 0M9.5 16a3.5 3.5 0 0 1 5 0M12 19.5v.01',
    name: { en: 'Wi-Fi chip', fr: 'Puce Wi-Fi' },
    line: { en: 'One frame followed from the antenna to the memory.', fr: 'Une trame suivie de l’antenne jusqu’à la mémoire.' },
  },
  {
    key: 'library-hardware-usb', url: 'hardware/usb', group: 'links',
    icon: 'M12 20V4M12 4l-2.5 3.5h5zM12 16l-5-3.5V10M12 13.5l5-3V8M12 20a1.5 1.5 0 1 0 0 .01M5.8 7.5h2.4V10H5.8zM17 8a1.3 1.3 0 1 0 0-2.6A1.3 1.3 0 0 0 17 8z',
    name: { en: 'USB-C', fr: 'USB-C' },
    line: { en: 'One drive followed from the plug going in to the first byte copied.', fr: 'Un disque externe suivi du branchement jusqu’au premier octet copié.' },
  },
  {
    key: 'library-hardware-gps', url: 'hardware/gps', group: 'links',
    icon: 'M12 21.5s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    name: { en: 'GPS receiver', fr: 'Récepteur GPS' },
    line: { en: 'One signal followed from the satellite to the dot on the map.', fr: 'Un signal suivi du satellite jusqu’au point sur la carte.' },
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

const cards = (list: Component[], lang: Lang) => `<ul>${list.map((c) => `<li><a href="${componentHref(c, lang)}"><b>${c.name[lang]}</b><span>${c.line[lang]}</span></a></li>`).join('')}</ul>`

// the foot of the Hardware page: one card per drawn component, by group
export function componentsBand(lang: Lang) {
  const fr = lang === 'fr'
  return `<section class="sec-chapter cmp-foot" id="components" aria-labelledby="cmp-band-h"><div class="sec-head"><h2 id="cmp-band-h">${fr ? 'Anatomies des composants' : 'Anatomy of the components'}</h2><p>${fr ? 'Chaque composant ouvert et dessiné niveau par niveau.' : 'Each component opened up and drawn level by level.'}</p></div>${GROUPS.map((g) => `<h3>${g[lang]}</h3>${cards(COMPONENTS.filter((c) => c.group === g.id), lang)}`).join('')}</section>`
}

// the trail above an anatomy page's title
export function componentTrail(c: Component, lang: Lang) {
  const fr = lang === 'fr'
  return `<nav class="cmp-trail" aria-label="${fr ? 'Fil d’Ariane' : 'Breadcrumb'}"><a href="${root(lang)}/library/">${fr ? 'Bibliothèque' : 'Library'}</a><span aria-hidden="true">›</span><a href="${root(lang)}/library/hardware/">${fr ? 'Matériel' : 'Hardware'}</a><span aria-hidden="true">›</span><span aria-current="page">${c.name[lang]}</span></nav>`
}

// the foot of an anatomy page: its neighbours in the machine, and the way to all the others
export function componentsFoot(current: string, lang: Lang) {
  const fr = lang === 'fr'
  const { group } = componentOf(current)
  const near = COMPONENTS.filter((c) => c.group === group && c.key !== current)
  return `<section class="sec-chapter cmp-foot" aria-labelledby="cmp-foot-h"><div class="sec-head"><h2 id="cmp-foot-h">${GROUPS.find((g) => g.id === group)![lang]}</h2></div>${cards(near, lang)}<p><a class="sec-btn small" href="${root(lang)}/library/hardware/#components">${fr ? 'Tous les composants' : 'All the components'}</a></p></section>`
}
