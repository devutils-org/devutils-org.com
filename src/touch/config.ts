// The touchscreen anatomy page's words: titles, families and the small labels of the parts,
// from the fingertip on the glass to the button that reacts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'stack', color: '#f2c46d', name: ['The opened phone', 'Le téléphone ouvert'], line: ['Glass, display, ribbon and board, one under the other.', 'Verre, écran, ruban et carte, l’un sous l’autre.'] },
  { id: 'grid', color: '#82e9ff', name: ['The electrode grid', 'La grille d’électrodes'], line: ['52 invisible lines, 576 crossings.', '52 lignes invisibles, 576 croisements.'] },
  { id: 'field', color: '#ff8fab', name: ['The field and the finger', 'Le champ et le doigt'], line: ['A tenth of a picofarad, and where it goes.', 'Un dixième de picofarad, et où il passe.'] },
  { id: 'controller', color: '#5fe0b5', name: ['Inside the touch chip', 'Dans la puce tactile'], line: ['From an electrical charge to a position.', 'D’une charge électrique à une position.'] },
  { id: 'noise', color: '#ffb27a', name: ['What misleads the measurement', 'Ce qui trompe la mesure'], line: ['Picture, charger, rain, palm and gloves.', 'Image, chargeur, pluie, paume et gants.'] },
  { id: 'system', color: '#d0a8ff', name: ['From the message to the picture', 'Du message à l’image'], line: ['Driver, app, frames and a kick from the motor.', 'Pilote, application, images et secousse du moteur.'] },
  { id: 'variants', color: '#c9d1e8', name: ['Other touch surfaces', 'Les autres surfaces tactiles'], line: ['Pens, resistive films, touchpads, fingerprints.', 'Stylets, films résistifs, pavés, empreintes.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'cover-glass': '0.6 mm', encapsulation: '10 µm', 'oled-panel': '120 Hz', 'touch-flex': 'FPC', 'touch-layer': '16 × 36', 'transmit-line': 'TX', 'receive-line': 'RX',
  'diamond-pattern': '≈ 4 mm', 'metal-mesh': '4 µm', 'border-traces': '52', 'mutual-capacitance': '1 pF', fingertip: '8 mm', 'body-return': '100 pF', 'panel-capacitance': '100 pF',
  'touch-controller': 'ARM', 'drive-signal': '300 kHz', 'touch-adc': '12 bits', baseline: '− 209', 'heat-map': '3 × 3', centroid: '±', 'finger-tracking': '10',
  'scan-rate': '240 Hz', 'touch-interrupt': 'SPI', 'hit-test': 'x, y', 'frame-drawing': '8.3 ms', 'latency-budget': '≈ 39 ms', 'haptic-motor': 'LRA', 'under-display-fingerprint': '8 × 8 mm',
}

export const touchConfig: DocConfig = { page: 'hardware/touch', prefix: 'touch', families: FAMILIES, labels: LABELS, words: (lang) => touchWords(lang) }

export function touchWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a touchscreen, from the finger to the button.', 'Anatomie d’un écran tactile, du doigt au bouton.'),
    lede: t('What happens in a phone when a finger touches the screen, level by level: the glass and the layers beneath it, a grid of invisible electrodes, the electric field between two of them, the chip that measures it, then the app and the picture. Followed through one tap on a play button, with a drawing at each level.', 'Ce qui se passe dans un téléphone quand un doigt touche l’écran, niveau par niveau : le verre et ce qu’il y a dessous, une grille d’électrodes invisibles, le champ électrique entre deux d’entre elles, la puce qui le mesure, puis l’application et l’image. Suivi à travers un seul appui sur un bouton lecture, avec un dessin à chaque niveau.'),
    journeyTitle: t('One tap, from the finger to the button', 'Un appui, du doigt au bouton'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the tap, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans l’appui, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this tap', 'Pour cet appui'),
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
