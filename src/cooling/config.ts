// The AI accelerator anatomy page's words: titles, families, the map from the board to a single multiplier,
// and how the page was made.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'board', color: '#f2c46d', name: ['The board and the cluster', 'La carte et la grappe'], line: ['Four chips, water, power and links.', 'Quatre puces, de l’eau, du courant et des liens.'] },
  { id: 'package', color: '#ff8fab', name: ['The package', 'Le boîtier'], line: ['One compute chip and its memory, side by side.', 'Une puce de calcul et sa mémoire, côte à côte.'] },
  { id: 'chip', color: '#a9abff', name: ['The blocks of the chip', 'Les blocs de la puce'], line: ['Memories, wires, cores and the great grids.', 'Des mémoires, des fils, des cœurs et de grandes grilles.'] },
  { id: 'array', color: '#82e9ff', name: ['The systolic array', 'Le réseau systolique'], line: ['How numbers cross the grid, beat by beat.', 'Comment les nombres traversent la grille, battement par battement.'] },
  { id: 'cell', color: '#5fe0b5', name: ['The compute cell', 'La case de calcul'], line: ['A multiplier, an adder and a few registers.', 'Un multiplieur, un additionneur et quelques registres.'] },
  { id: 'numbers', color: '#d0a8ff', name: ['Numbers and their price', 'Les nombres et leur prix'], line: ['Short formats, energy, advertised rates.', 'Formats courts, énergie, débits annoncés.'] },
  { id: 'family', color: '#c9d1e8', name: ['Around the accelerator', 'Autour de l’accélérateur'], line: ['The operation, the compiler and the cousins.', 'L’opération, le compilateur et les cousins.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'accelerator-board': 'TPU v4', 'host-link': 'PCIe ×16', 'power-stages': 'VRM', 'ici-link': 'ICI', pod: '4 096', 'compute-die': '7 nm',
  'hbm-stack': 'HBM', 'micro-bump': '55 µm', 'common-memory': 'CMEM', 'tensor-dma': 'DMA', tensorcore: '×2', 'vector-memory': 'VMEM',
  sequencer: 'VLIW', 'matrix-unit': 'MXU', 'vector-unit': '128', 'systolic-array': '128 × 128', 'weight-loading': 'W', 'input-skew': 'X',
  'partial-sum': 'Σ', accumulators: 'Y', utilization: '%', 'mac-cell': 'MAC', 'small-multiplier': '8 × 8', 'wide-adder': 'FP32',
  bfloat16: 'BF16', 'int8-quantization': 'INT8', 'energy-per-operation': 'pJ', 'peak-throughput': 'TFLOPS', 'matrix-multiplication': 'Y = X × W', 'xla-compiler': 'XLA',
  'gpu-comparison': 'GPU', 'laptop-npu': 'NPU', 'tpu-generations': 'v1 → 8',
}

export const coolingConfig: DocConfig = { page: 'hardware/cooling', prefix: 'cooling', families: FAMILIES, labels: LABELS, words: (lang) => coolingWords(lang) }

export function coolingWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of an AI accelerator, from the board to the multiplier.', 'Anatomie d’un accélérateur IA, de la carte au multiplieur.'),
    lede: t('What an AI accelerator does, level by level: the board and its four water-cooled chips, the package and its stacks of memory, the floorplan of the chip, the grid where numbers advance in waves, and a single compute cell. Followed through one matrix multiplication in a Google TPU v4, with a drawing at each level.', 'Ce que fait un accélérateur IA, niveau par niveau : la carte et ses quatre puces refroidies par eau, le boîtier et ses piles de mémoire, le plan de la puce, la grille où les nombres avancent par vagues, et une seule case de calcul. Suivi à travers une multiplication de matrices dans un Google TPU v4, avec un dessin à chaque niveau.'),
    journeyTitle: t('One matrix multiplication, from the board to the multiplier', 'Une multiplication de matrices, de la carte au multiplieur'),
    catalogTitle: t('Every part', 'Toutes les pièces'),
    catalogIntro: t('One card per part or idea, by family: what it is, how it works, its part in the multiplication, what is inside, a few orders of magnitude and what it is linked to.', 'Une fiche par pièce ou idée, par famille : ce que c’est, comment ça marche, son rôle dans la multiplication, ce qu’il y a dedans, quelques ordres de grandeur et ce à quoi c’est relié.'),
    focus: t('For this multiplication', 'Pour cette multiplication'),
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
