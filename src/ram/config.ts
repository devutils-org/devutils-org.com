// The RAM anatomy page's words: titles, families, the map from the module to the cell,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'module', color: '#f2c46d', name: ['The module', 'La barrette'], line: ['What carries the chips, feeds them and links them to the board.', 'Ce qui porte les puces, les alimente et les relie à la carte.'] },
  { id: 'controller', color: '#a9abff', name: ['The controller, in the processor', 'Le contrôleur, dans le processeur'], line: ['What turns an address into commands and puts them in the right order.', 'Ce qui traduit une adresse en commandes et les met dans le bon ordre.'] },
  { id: 'bus', color: '#82e9ff', name: ['The bus', 'Le bus'], line: ['The wires between the processor and the chips, and how to talk fast on them.', 'Les fils entre le processeur et les puces, et la façon d’y parler vite.'] },
  { id: 'chip', color: '#5fe0b5', name: ['A DRAM chip', 'Une puce de DRAM'], line: ['The banks, decoders and outputs of a single chip.', 'Les banques, les décodeurs et les sorties d’une seule puce.'] },
  { id: 'array', color: '#d0a8ff', name: ['The array', 'La matrice'], line: ['Rows, columns, and the amplifiers that read them.', 'Des lignes, des colonnes, et les amplificateurs qui les lisent.'] },
  { id: 'cell', color: '#c9d1e8', name: ['The cell', 'La cellule'], line: ['One transistor, one capacitor, and a charge that leaks away.', 'Un transistor, un condensateur, et une charge qui fuit.'] },
  { id: 'ideas', color: '#ff8fab', name: ['Speed and reliability', 'Vitesse et fiabilité'], line: ['What sets the latency, the bandwidth and the error rate.', 'Ce qui fixe la latence, le débit et le taux d’erreurs.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  dimm: 'UDIMM', contacts: '288', 'module-pmic': '5 V', spd: 'EEPROM', 'memory-controller': 'IMC', channel: '2 × 32 bits',
  'command-bus': 'CA', 'data-bus': 'DQ', strobe: 'DQS', burst: 'BL16', termination: 'ODT', 'dram-chip': '×8',
  prefetch: '16n', 'mode-registers': 'MR', wordline: 'WL', bitline: 'BL', 'sense-amplifier': 'SA', 'row-buffer': 'page',
  precharge: 'VDD/2', capacitor: 'fF', refresh: 'REF', 'dram-process': '1a · 1b · 1c', timings: 'CL-tRCD-tRP', 'memory-profiles': 'XMP · EXPO',
  'ddr-generations': 'DDR4 · DDR5',
}

export const ramConfig: DocConfig = { page: 'hardware/ram', prefix: 'ram', families: FAMILIES, labels: LABELS, words: (lang) => ramWords(lang) }

export function ramWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of RAM, from the module to the cell.', 'Anatomie de la RAM, de la barrette à la cellule.'),
    lede: t('What is inside a memory module, level by level: the module on the motherboard, the bus that links it to the processor, the banks of a chip, the array, and the cell that keeps a single bit. Followed through one read, with a drawing at each level.', 'Ce qu’il y a dans une barrette de mémoire, niveau par niveau : la barrette sur la carte mère, le bus qui la relie au processeur, les banques d’une puce, la matrice, et la cellule qui garde un seul bit. Suivi à travers une seule lecture, avec un dessin à chaque niveau.'),
    journeyTitle: t('One read, from the module to the cell', 'Une lecture, de la barrette à la cellule'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in reading a line, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans la lecture d’une ligne, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For one read', 'Pour une lecture'),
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
