// The motherboard anatomy page's words: titles, families, the map from the button to the signal,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'board', color: '#f2c46d', name: ['The board and its connectors', 'La carte et ses connecteurs'], line: ['What you see when you open the case.', 'Ce qu’on voit en ouvrant le boîtier.'] },
  { id: 'power', color: '#ff8fab', name: ['Power', 'L’alimentation'], line: ['From 12 V to the single volt the processor asks for.', 'Du 12 V au volt unique que demande le processeur.'] },
  { id: 'chipset', color: '#a9abff', name: ['Chipset, clock and reset', 'Chipset, horloge et reset'], line: ['What coordinates the board and hands out the ports.', 'Ce qui coordonne la carte et distribue les ports.'] },
  { id: 'firmware', color: '#82e9ff', name: ['Start-up', 'Le démarrage'], line: ['The first code that runs, and the chip it lives in.', 'Le premier code exécuté, et la puce où il vit.'] },
  { id: 'pcb', color: '#5fe0b5', name: ['The circuit board', 'Le circuit imprimé'], line: ['Layers of copper and glass fibre.', 'Des couches de cuivre et de fibre de verre.'] },
  { id: 'pcie', color: '#d0a8ff', name: ['The PCI Express exchange', 'L’échange PCI Express'], line: ['How a question leaves and how the answer comes back.', 'Comment une question part et comment la réponse revient.'] },
  { id: 'signal', color: '#c9d1e8', name: ['The signal of a lane', 'Le signal d’une voie'], line: ['Two wires, a wave, 32 billion bits per second.', 'Deux fils, une onde, 32 milliards de bits par seconde.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'atx-board': '305 × 244 mm', socket: 'LGA', 'dimm-slots': 'DDR5', 'pcie-slot': '×16', 'm2-slot': 'NVMe', 'rear-io': 'USB · RJ45',
  'atx-connector': 'ATX', 'eps-connector': 'EPS 12 V', 'standby-power': '5VSB', 'power-sequence': 'PS_ON# · PWR_OK', vrm: 'VRM', 'pwm-controller': 'PWM',
  'power-stage': 'MOSFET', chipset: 'PCH', 'dmi-link': 'DMI', 'clock-generator': '100 MHz', 'reset-signal': 'PERST#', 'super-io': 'Super I/O · EC',
  'spi-flash': 'SPI', 'management-engine': 'CSME · PSP', 'reset-vector': '0xFFFFFFF0', post: 'POST', 'cmos-battery': 'CR2032', 'pcb-layers': 'FR-4',
  'copper-plane': 'GND', impedance: '85 Ω', 'pcie-link': '×16', 'link-training': 'LTSSM', tlp: 'TLP', serdes: 'SerDes',
  'differential-pair': 'D+ · D−', 'ac-coupling': '≈ 220 nF', equalization: 'FFE · CTLE · DFE',
}

export const motherboardConfig: DocConfig = { page: 'hardware/motherboard', prefix: 'motherboard', families: FAMILIES, labels: LABELS, words: (lang) => motherboardWords(lang) }

export function motherboardWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a motherboard, from the button to the signal.', 'Anatomie d’une carte mère, du bouton au signal.'),
    lede: t('What a motherboard does, level by level: the board and its connectors, power coming up, the first code that runs, the layers of the circuit board, and the signal of a single PCI Express lane. Followed through one start-up, with a drawing at each level.', 'Ce que fait une carte mère, niveau par niveau : la carte et ses connecteurs, l’arrivée du courant, le premier code exécuté, les couches du circuit imprimé, et le signal d’une seule voie PCI Express. Suivi à travers un démarrage, avec un dessin à chaque niveau.'),
    journeyTitle: t('One start-up, from the button to the signal', 'Un démarrage, du bouton au signal'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the start-up, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans le démarrage, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this start-up', 'Pour ce démarrage'),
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
