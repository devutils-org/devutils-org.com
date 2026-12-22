// The mouse anatomy page's words: titles, families, and the small label of each part.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'body', color: '#f2c46d', name: ['The body of the mouse', 'Le corps de la souris'], line: ['What the hand holds, and what slides.', 'Ce que la main tient, et ce qui glisse.'] },
  { id: 'clicks', color: '#ff8fab', name: ['Clicks and notches', 'Les clics et les crans'], line: ['Metal that snaps, or light that is cut.', 'Du métal qui claque, ou de la lumière que l’on coupe.'] },
  { id: 'optics', color: '#ffb27a', name: ['Light and desk', 'La lumière et le bureau'], line: ['Lighting the grain of a surface, and its traps.', 'Éclairer le grain d’une surface, et ses pièges.'] },
  { id: 'sensor', color: '#5fe0b5', name: ['The camera chip', 'La puce photo'], line: ['1,296 pixels, ten thousand times a second.', '1 296 pixels, dix mille fois par seconde.'] },
  { id: 'compute', color: '#82e9ff', name: ['The calculation', 'Le calcul'], line: ['From two images to a displacement.', 'De deux images à un déplacement.'] },
  { id: 'host', color: '#a9abff', name: ['Up to the pointer', 'Jusqu’au pointeur'], line: ['Messages, a system, an arrow.', 'Des messages, un système, une flèche.'] },
  { id: 'variants', color: '#c9d1e8', name: ['Other pointing devices', 'Les autres pointeurs'], line: ['Without a cable, with a ball, under a finger.', 'Sans fil, à boule, sous le doigt.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'mouse-shell': '80 g', 'mouse-feet': 'PTFE', 'mouse-board': 'PCB', 'mouse-cable': '5 V', 'scroll-wheel': '24 × 15°',
  microswitch: '0.6 N', 'optical-switch': 'IR', 'click-debounce': '≈ ms', 'wheel-encoder': '00 01 11 10',
  'light-source': '850 nm', 'light-guide': '42°', 'grazing-light': '5–20°', 'desk-texture': '5–500 µm', 'imaging-lens': '1:1', 'lift-off': '1–3 mm', 'laser-tracking': 'VCSEL', 'glass-surface': 'SiO₂',
  'sensor-chip': 'PMW3360', 'pixel-array': '36 × 36', photodiode: '30 µm', 'frame-rate': '10 kHz', 'auto-exposure': '20 µs', 'frame-memory': 'SRAM',
  'reference-image': 'n − 1', 'image-comparison': '5 × 5', 'sub-pixel': '0.33', 'motion-counts': '+4', 'sensor-resolution': '25.4 µm', 'motion-filter': '≈ 5°', 'tracking-limits': 'm/s · g',
  'mouse-controller': 'MCU', 'motion-report': '8 B', 'polling-rate': '1 kHz', 'mouse-driver': 'HID', 'pointer-acceleration': '× 11', 'pointer-plane': '64 × 64', 'motion-latency': '≈ 23 ms',
  'wireless-mouse': '2.4 GHz', 'sleep-modes': '18 µA', 'ball-mouse': '1984', touchpad: '≈ 100 Hz',
}

export const mouseConfig: DocConfig = { page: 'hardware/mouse', prefix: 'mouse', families: FAMILIES, labels: LABELS, words: (lang) => mouseWords(lang) }

export function mouseWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a mouse, from the desk to the pointer.', 'Anatomie d’une souris, du bureau au pointeur.'),
    lede: t('What happens in an optical mouse, level by level: the opened shell, the infrared light skimming the desk, the tiny camera above it, the two images it compares, then the cable and the arrow on the screen. Followed through one 5 mm movement, with a drawing at each level.', 'Ce qui se passe dans une souris optique, niveau par niveau : la coque ouverte, la lumière infrarouge qui rase le bureau, le minuscule appareil photo placé au-dessus, les deux images qu’il compare, puis le câble et la flèche à l’écran. Suivi à travers un seul geste de 5 mm, avec un dessin à chaque niveau.'),
    journeyTitle: t('Five millimetres, from the desk to the pointer', 'Cinq millimètres, du bureau au pointeur'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the movement, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans le geste, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this movement', 'Pour ce geste'),
    inside: t('Inside', 'Dedans'),
    numbers: t('Orders of magnitude', 'Ordres de grandeur'),
    links: t('Linked to', 'Relié à'),
    layers: t('Layers of the stack', 'Couches de la pile'),
    examples: t('In real life', 'En vrai'),
    myth: t('Common belief', 'Idée reçue'),
    further: t('To go further', 'Pour aller plus loin'),
    chips: t('Parts at work', 'Pièces en jeu'),
    avoid: t('Limits', 'Limites'),
    code: '',
    xref: t('On other pages', 'Sur d’autres pages'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
  }
}
