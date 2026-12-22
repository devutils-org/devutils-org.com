// The display anatomy page's words: titles, families, the map from the monitor to the molecules,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'monitor', color: '#f2c46d', name: ['The monitor', 'Le moniteur'], line: ['What is on the desk, and what you find when you open it.', 'Ce qui est sur le bureau, et ce qu’on trouve en l’ouvrant.'] },
  { id: 'backlight', color: '#ff8fab', name: ['The light at the back', 'La lumière de derrière'], line: ['An LCD panel makes no light: it has to be produced, spread and straightened.', 'Une dalle LCD n’éclaire pas : il faut produire la lumière, l’étaler et la redresser.'] },
  { id: 'link', color: '#82e9ff', name: ['The link with the computer', 'La liaison avec l’ordinateur'], line: ['Four fast pairs for the image, one slow pair to agree on it.', 'Quatre paires rapides pour l’image, une paire lente pour se mettre d’accord.'] },
  { id: 'electronics', color: '#a9abff', name: ['The electronics', 'L’électronique'], line: ['The chips that receive the image, correct it and set the pace of the panel.', 'Les puces qui reçoivent l’image, la corrigent et donnent son rythme à la dalle.'] },
  { id: 'matrix', color: '#5fe0b5', name: ['Driving the panel', 'La commande de la dalle'], line: ['How a number becomes a voltage and finds the right crossing.', 'Comment un nombre devient une tension et trouve le bon croisement.'] },
  { id: 'pixel', color: '#d0a8ff', name: ['Inside a pixel', 'Dans un pixel'], line: ['Two sheets of glass, a few microns of liquid, and what is laid on them.', 'Deux verres, quelques microns de liquide, et ce qu’on pose dessus.'] },
  { id: 'ideas', color: '#c9d1e8', name: ['Light, speed and other panels', 'Lumière, vitesse et autres dalles'], line: ['What sets the brightness, the sharpness in motion and the colours.', 'Ce qui fixe la luminosité, la netteté en mouvement et les couleurs.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  monitor: '27"', 'lcd-panel': '2560 × 1440', 'dp-cable': 'DP', 'led-bar': '450 nm', 'optical-films': 'BEF', 'reflective-polarizer': 'DBEF',
  'backlight-driver': '≈ 60 V', 'local-dimming': 'mini-LED', 'main-link': '4 × 8.1', 'aux-channel': 'AUX', edid: '128', 'frame-memory': 'DRAM',
  overdrive: 'OD', 'timing-controller': 'TCON', 'panel-bias': 'VGH · VGL', 'chip-on-film': 'COF', 'source-driver': '960', 'gamma-reference': '2.2',
  'polarity-inversion': '±', 'gate-driver': 'GOA', 'gate-data-lines': '1440 · 7680', 'variable-refresh': 'VRR', 'sub-pixel': 'R · G · B', 'liquid-crystal': '3 µm',
  'alignment-layer': 'PI', 'black-matrix': 'BM', 'thin-film-transistor': 'TFT', 'storage-capacitor': 'pF', 'pixel-electrodes': 'ITO', polarization: '2φ',
  'light-budget': '≈ 5–10 %', 'response-time': 'ms', 'colour-gamut': 'sRGB · P3', 'lcd-modes': 'TN · VA · IPS',
}

export const displayConfig: DocConfig = { page: 'hardware/display', prefix: 'display', families: FAMILIES, labels: LABELS, words: (lang) => displayWords(lang) }

export function displayWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a display, from the cable to the light.', 'Anatomie d’un écran, du câble à la lumière.'),
    lede: t('What is inside a computer monitor, level by level: the panel and its light, the board that receives the image, the wires at the edge of the glass, the layers of a pixel, and the molecules that turn to let light through. Followed through one pixel of one image, with a drawing at each level.', 'Ce qu’il y a dans un écran d’ordinateur, niveau par niveau : la dalle et sa lumière, la carte qui reçoit l’image, les fils au bord du verre, les couches d’un pixel, et les molécules qui tournent pour laisser passer la lumière. Suivi à travers un seul pixel d’une seule image, avec un dessin à chaque niveau.'),
    journeyTitle: t('One pixel, from the cable to the light', 'Un pixel, du câble à la lumière'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in showing our pixel, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans l’affichage de notre pixel, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For our pixel', 'Pour notre pixel'),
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
