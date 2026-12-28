// The SSD anatomy page's words: titles, families, the map from the connector to the cell,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'module', color: '#f2c46d', name: ['The M.2 card', 'La carte M.2'], line: ['What carries the chips, feeds them and cools them.', 'Ce qui porte les puces, les alimente et les refroidit.'] },
  { id: 'protocol', color: '#82e9ff', name: ['Talking to the PC', 'Le dialogue avec le PC'], line: ['How a command arrives and how the data crosses over.', 'Comment une commande arrive et comment les données traversent.'] },
  { id: 'controller', color: '#a9abff', name: ['The controller', 'Le contrôleur'], line: ['A whole small computer, dedicated to the flash.', 'Un petit ordinateur entier, dédié à la flash.'] },
  { id: 'ftl', color: '#ff8fab', name: ['The translation layer', 'La couche de traduction'], line: ['The software that makes flash look like a disk.', 'Le logiciel qui fait passer de la flash pour un disque.'] },
  { id: 'package', color: '#5fe0b5', name: ['The flash chips', 'Les puces de flash'], line: ['Stacked dies, divided into planes.', 'Des puces empilées, découpées en plans.'] },
  { id: 'array', color: '#d0a8ff', name: ['The 3D array', 'La matrice en 3D'], line: ['Hundreds of layers pierced by vertical holes.', 'Des centaines de couches percées de trous verticaux.'] },
  { id: 'cell', color: '#c9d1e8', name: ['The cell', 'La cellule'], line: ['A few trapped electrons, and what becomes of them.', 'Quelques électrons piégés, et ce qu’ils deviennent.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'm2-module': '22 × 80 mm', 'edge-connector': 'M key', 'power-loss-protection': 'PLP', 'dram-cache': 'LPDDR4', queues: 'SQ · CQ', 'pcie-link': '×4',
  'host-memory-buffer': 'HMB', trim: 'Deallocate', 'write-buffer': 'SRAM', encryption: 'AES', 'ecc-engine': 'LDPC', 'flash-interface': 'ONFI · Toggle',
  'mapping-table': 'L2P', 'garbage-collection': 'GC', 'over-provisioning': 'OP', 'write-amplification': 'WAF', 'nand-package': 'BGA', 'nand-die': '1 Tbit',
  'charge-pump': '≈ 20 V', 'peripheral-circuits': 'CMOS', wordline: 'WL', 'slc-cache': 'pSLC', 'tunnel-oxide': 'SiO₂', programming: 'ISPP',
  'threshold-voltage': 'Vt', 'bits-per-cell': 'SLC · TLC · QLC', endurance: 'TBW',
}

export const ssdConfig: DocConfig = { page: 'hardware/ssd', prefix: 'ssd', families: FAMILIES, labels: LABELS, words: (lang) => ssdWords(lang) }

export function ssdWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of an SSD, from the connector to the cell.', 'Anatomie d’un SSD, du connecteur à la cellule.'),
    lede: t('What is inside an NVMe SSD, level by level: the M.2 card, the controller, the stacked flash dies, the layers of a block, and the cell that traps a few electrons. Followed through one write, with a drawing at each level.', 'Ce qu’il y a dans un SSD NVMe, niveau par niveau : la carte M.2, le contrôleur, les puces de flash empilées, les couches d’un bloc, et la cellule qui piège quelques électrons. Suivi à travers une seule écriture, avec un dessin à chaque niveau.'),
    journeyTitle: t('One write, from the connector to the cell', 'Une écriture, du connecteur à la cellule'),
    focus: t('For one write', 'Pour une écriture'),
  }
}
